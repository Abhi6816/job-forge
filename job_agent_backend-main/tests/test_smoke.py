import importlib
import inspect
import os
import uuid
from types import SimpleNamespace

import pytest
from httpx import ASGITransport, AsyncClient


class FakeQuery:
    def __init__(self, store: dict, table_name: str):
        self.store = store
        self.table_name = table_name
        self._filters = []
        self._limit = None
        self._order = None
        self._select = "*"
        self._pending_update = None
        self._pending_insert = None

    def select(self, columns: str):
        self._select = columns
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def eq(self, key: str, value):
        self._filters.append(("eq", key, value))
        return self

    def is_(self, key: str, value):
        self._filters.append(("is", key, value))
        return self

    def gte(self, key: str, value):
        self._filters.append(("gte", key, value))
        return self

    def order(self, key: str, desc: bool = False):
        self._order = (key, desc)
        return self

    def update(self, payload: dict):
        self._pending_update = payload
        return self

    def insert(self, payload: dict):
        self._pending_insert = payload
        return self

    def _apply_filters(self, rows: list[dict]) -> list[dict]:
        out = rows
        for op, key, value in self._filters:
            if op == "eq":
                out = [r for r in out if r.get(key) == value]
            elif op == "is":
                out = [r for r in out if r.get(key) is value]
            elif op == "gte":
                out = [r for r in out if r.get(key) is not None and r.get(key) >= value]
        return out

    def _project(self, rows: list[dict]) -> list[dict]:
        if self._select == "*":
            return rows

        cols = [c.strip() for c in self._select.split(",") if c.strip()]
        return [{k: r.get(k) for k in cols} for r in rows]

    def execute(self):
        table = self.store.setdefault(self.table_name, [])

        if self._pending_insert is not None:
            row = dict(self._pending_insert)
            row.setdefault("id", str(uuid.uuid4()))
            table.append(row)
            return SimpleNamespace(data=[row])

        if self._pending_update is not None:
            rows = self._apply_filters(table)
            for row in rows:
                row.update(self._pending_update)
            return SimpleNamespace(data=rows)

        rows = self._apply_filters(table)

        if self._order:
            key, desc = self._order
            rows = sorted(rows, key=lambda r: r.get(key), reverse=desc)

        if self._limit is not None:
            rows = rows[: self._limit]

        rows = self._project(rows)
        return SimpleNamespace(data=rows)


class FakeSupabase:
    def __init__(self):
        self.store = {
            "user_profile": [
                {
                    "id": "profile-1",
                    "name": "Test User",
                    "skills": "python",
                    "role": "Engineer",
                    "experience": "3 years",
                    "job_keywords": "backend",
                    "location": "Remote",
                    "remote": True,
                    "resume_text": "existing resume",
                }
            ],
            "jobs": [
                {
                    "id": "job-1",
                    "session_id": "session-1",
                    "title": "Backend Engineer",
                    "company": "Acme",
                    "link": "https://example.com/job-1",
                    "source": "jsearch",
                    "score": None,
                    "cover_letter": None,
                    "tailored_resume": None,
                }
            ],
            "agent_logs": [{"id": "log-1", "created_at": "2026-02-26T00:00:00Z"}],
            "sessions": [],
        }

    def table(self, table_name: str):
        return FakeQuery(self.store, table_name)


@pytest.fixture()
def app_module(monkeypatch):
    os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
    os.environ.setdefault("SUPABASE_KEY", "test-key")
    os.environ.setdefault("CORS_ORIGINS", "https://job-forge-ai.vercel.app")
    os.environ.setdefault("JSEARCH_API_KEY", "test-key")

    import main

    importlib.reload(main)

    fake_supabase = FakeSupabase()
    monkeypatch.setattr(main, "supabase", fake_supabase)
    monkeypatch.setattr(main, "run_orchestrator", lambda: {"status": "completed", "session_id": "session-1"})
    monkeypatch.setattr(main, "run_scraper", lambda session_id: {"status": "completed", "session_id": session_id})
    monkeypatch.setattr(main, "run_scoring", lambda session_id: {"status": "completed", "session_id": session_id})
    monkeypatch.setattr(main, "run_cover_letters", lambda session_id: {"status": "completed", "session_id": session_id})
    monkeypatch.setattr(main, "run_resume_writer", lambda session_id: {"status": "completed", "session_id": session_id})
    monkeypatch.setattr(main, "get_recommendations", lambda: [{"id": "job-1"}])
    monkeypatch.setattr(main, "parse_pdf", lambda _f: "resume text from pdf")
    monkeypatch.setattr(main, "parse_docx", lambda _f: "resume text from docx")

    return main, fake_supabase


@pytest.mark.asyncio
async def test_all_routes_exist(app_module):
    main, _ = app_module
    routes = {
        (method, route.path)
        for route in main.app.routes
        if hasattr(route, "methods")
        for method in (route.methods or [])
    }

    expected = {
        ("GET", "/"),
        ("GET", "/profile"),
        ("POST", "/profile"),
        ("POST", "/search"),
        ("POST", "/scrape/{session_id}"),
        ("POST", "/score/{session_id}"),
        ("POST", "/cover-letters/{session_id}"),
        ("POST", "/resume/{session_id}"),
        ("GET", "/jobs/{session_id}"),
        ("GET", "/job/{job_id}"),
        ("GET", "/redirect/{job_id}"),
        ("GET", "/recommendations"),
        ("GET", "/logs"),
        ("POST", "/upload-resume"),
    }

    assert expected.issubset(routes)


@pytest.mark.asyncio
async def test_endpoint_status_codes(app_module):
    main, _ = app_module
    transport = ASGITransport(app=main.app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        assert (await client.get("/")).status_code == 200
        assert (await client.get("/profile")).status_code == 200
        assert (
            await client.post(
                "/profile",
                json={
                    "name": "Updated",
                    "skills": "python,fastapi",
                    "role": "Backend Engineer",
                    "experience": "4 years",
                    "job_keywords": "python backend",
                    "location": "US",
                    "remote": True,
                    "resume_text": "resume",
                },
            )
        ).status_code == 200
        assert (await client.post("/profile", json={})).status_code == 400
        assert (await client.post("/search")).status_code == 200
        assert (await client.post("/scrape/session-1")).status_code == 200
        assert (await client.post("/score/session-1")).status_code == 200
        assert (await client.post("/cover-letters/session-1")).status_code == 200
        assert (await client.post("/resume/session-1")).status_code == 200
        assert (await client.get("/jobs/session-1")).status_code == 200
        assert (await client.get("/job/job-1")).status_code == 200

        redirect_hit = await client.get("/redirect/job-1", follow_redirects=False)
        assert redirect_hit.status_code in (302, 307)

        assert (await client.get("/redirect/missing-job", follow_redirects=False)).status_code == 404
        assert (await client.get("/recommendations")).status_code == 200
        assert (await client.get("/logs")).status_code == 200

        upload_ok = await client.post(
            "/upload-resume",
            files={"file": ("resume.pdf", b"%PDF-1.4 fake", "application/pdf")},
        )
        assert upload_ok.status_code == 200

        upload_bad = await client.post(
            "/upload-resume",
            files={"file": ("resume.txt", b"plain", "text/plain")},
        )
        assert upload_bad.status_code == 400


def test_worker_signatures_accept_session_id():
    from workers.cover_worker import run_cover_letters
    from workers.resume_worker import run_resume_writer
    from workers.scoring_worker import run_scoring
    from workers.scraper_worker import run_scraper

    for fn in (run_scraper, run_scoring, run_cover_letters, run_resume_writer):
        sig = inspect.signature(fn)
        assert "session_id" in sig.parameters


def test_scraper_pipeline_runs_without_crashing(monkeypatch):
    import workers.scraper_worker as scraper_worker

    fake_supabase = FakeSupabase()

    monkeypatch.setattr(
        scraper_worker,
        "scrape_job_api",
        lambda: [
            {
                "title": "SWE",
                "company": "Acme",
                "link": "https://example.com/new-job-1",
                "source": "linkedin",
            }
        ],
    )
    monkeypatch.setattr(
        scraper_worker,
        "scrape_remotive",
        lambda: [
            {
                "title": "Backend",
                "company": "Beta",
                "link": "https://example.com/new-job-2",
                "source": "indeed",
            }
        ],
    )
    monkeypatch.setattr(scraper_worker, "supabase", fake_supabase)

    result = scraper_worker.run_scraper("session-smoke")

    assert result["status"] == "completed"
    assert result["session_id"] == "session-smoke"
    assert result["jobs_scraped"] == 2
    assert result["jobs_saved"] >= 2

    saved = [j for j in fake_supabase.store["jobs"] if j.get("session_id") == "session-smoke"]
    assert len(saved) >= 2
