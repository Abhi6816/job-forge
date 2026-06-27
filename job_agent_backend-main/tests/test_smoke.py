import importlib
import inspect
import os
import time
import uuid
from types import SimpleNamespace
from uuid import UUID

import jwt
import pytest
from httpx import ASGITransport, AsyncClient


JWT_SECRET = "test-jwt-secret-for-pytest"


def _mint_jwt(user_id: UUID, *, ttl: int = 3600) -> str:
    """Create a Supabase-shaped HS256 JWT for the test user."""
    now = int(time.time())
    return jwt.encode(
        {"sub": str(user_id), "iat": now, "exp": now + ttl, "role": "authenticated"},
        JWT_SECRET,
        algorithm="HS256",
    )


USER_A = UUID("11111111-1111-1111-1111-111111111111")
USER_B = UUID("22222222-2222-2222-2222-222222222222")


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
                    "user_id": str(USER_A),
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
                    "user_id": str(USER_A),
                    "session_id": "session-1",
                    "title": "Backend Engineer",
                    "company": "Acme",
                    "link": "https://example.com/job-1",
                    "source": "jsearch",
                    "score": None,
                    "cover_letter": None,
                    "tailored_resume": None,
                },
                {
                    "id": "job-2",
                    "user_id": str(USER_B),
                    "session_id": "session-1",
                    "title": "Frontend Engineer",
                    "company": "Beta",
                    "link": "https://example.com/job-2",
                    "source": "jsearch",
                    "score": None,
                    "cover_letter": None,
                    "tailored_resume": None,
                },
            ],
            "agent_logs": [
                {"id": "log-1", "user_id": str(USER_A), "created_at": "2026-02-26T00:00:00Z"}
            ],
            "sessions": [],
        }

    def table(self, table_name: str):
        return FakeQuery(self.store, table_name)


@pytest.fixture()
def app_module(monkeypatch):
    os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
    os.environ.setdefault("SUPABASE_KEY", "test-key")
    os.environ["SUPABASE_JWT_SECRET"] = JWT_SECRET
    os.environ.setdefault("CORS_ORIGINS", "https://job-forge-ai.vercel.app")
    os.environ.setdefault("JSEARCH_API_KEY", "test-key")

    import main
    import workers.application_worker as application_worker

    importlib.reload(main)

    fake_supabase = FakeSupabase()
    # main.py imports `supabase` at module load, but the workers do their own
    # `from db.supabase_client import supabase` — that captured the real client
    # and would try to reach the network. Patch both so any path through the
    # code (route handler or worker) hits the fake store.
    monkeypatch.setattr(main, "supabase", fake_supabase)
    monkeypatch.setattr(application_worker, "supabase", fake_supabase)
    monkeypatch.setattr(
        main,
        "run_orchestrator",
        lambda user_id: {"status": "completed", "session_id": "session-1"},
    )
    monkeypatch.setattr(
        main,
        "run_scraper",
        lambda session_id, user_id: {"status": "completed", "session_id": session_id},
    )
    monkeypatch.setattr(
        main,
        "run_scoring",
        lambda session_id, user_id: {"status": "completed", "session_id": session_id},
    )
    monkeypatch.setattr(
        main,
        "run_cover_letters",
        lambda session_id, user_id: {"status": "completed", "session_id": session_id},
    )
    monkeypatch.setattr(
        main,
        "run_resume_writer",
        lambda session_id, user_id: {"status": "completed", "session_id": session_id},
    )
    monkeypatch.setattr(
        main,
        "get_recommendations",
        lambda user_id: [{"id": "job-1"}] if str(user_id) == str(USER_A) else [],
    )
    monkeypatch.setattr(main, "parse_pdf", lambda _f: "resume text from pdf")
    monkeypatch.setattr(main, "parse_docx", lambda _f: "resume text from docx")

    return main, fake_supabase


def auth_headers(user_id: UUID = USER_A) -> dict[str, str]:
    return {"Authorization": f"Bearer {_mint_jwt(user_id)}"}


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
async def test_unauthenticated_requests_get_401(app_module):
    """Every protected endpoint must reject requests without an Authorization
    header. This is the negative test for the data leak fix."""
    main, _ = app_module
    transport = ASGITransport(app=main.app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # `/` is intentionally public.
        assert (await client.get("/")).status_code == 200

        # Everything else requires a JWT.
        protected = [
            ("GET", "/profile"),
            ("GET", "/recommendations"),
            ("GET", "/logs"),
            ("GET", "/dashboard-stats"),
            ("GET", "/jobs/session-1"),
            ("GET", "/job/job-1"),
            ("POST", "/search"),
            ("POST", "/scrape/session-1"),
            ("POST", "/score/session-1"),
            ("POST", "/cover-letters/session-1"),
            ("POST", "/resume/session-1"),
            ("POST", "/apply/job-1"),
        ]
        for method, path in protected:
            r = await client.request(method, path)
            assert r.status_code == 401, f"{method} {path} returned {r.status_code}"


@pytest.mark.asyncio
async def test_bad_jwt_rejected(app_module):
    main, _ = app_module
    transport = ASGITransport(app=main.app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.get(
            "/profile",
            headers={"Authorization": "Bearer not-a-real-jwt"},
        )
        assert r.status_code == 401


@pytest.mark.asyncio
async def test_endpoint_status_codes(app_module):
    main, _ = app_module
    transport = ASGITransport(app=main.app)
    headers = auth_headers(USER_A)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        assert (await client.get("/")).status_code == 200
        assert (await client.get("/profile", headers=headers)).status_code == 200
        assert (
            await client.post(
                "/profile",
                headers=headers,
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
        assert (
            await client.post("/profile", headers=headers, json={})
        ).status_code == 400
        assert (await client.post("/search", headers=headers)).status_code == 200
        assert (
            await client.post("/scrape/session-1", headers=headers)
        ).status_code == 200
        assert (
            await client.post("/score/session-1", headers=headers)
        ).status_code == 200
        assert (
            await client.post("/cover-letters/session-1", headers=headers)
        ).status_code == 200
        assert (
            await client.post("/resume/session-1", headers=headers)
        ).status_code == 200
        assert (
            await client.get("/jobs/session-1", headers=headers)
        ).status_code == 200
        assert (await client.get("/job/job-1", headers=headers)).status_code == 200

        redirect_hit = await client.get(
            "/redirect/job-1", headers=headers, follow_redirects=False
        )
        assert redirect_hit.status_code in (302, 307)

        assert (
            await client.get(
                "/redirect/missing-job", headers=headers, follow_redirects=False
            )
        ).status_code == 404
        assert (await client.get("/recommendations", headers=headers)).status_code == 200
        assert (await client.get("/logs", headers=headers)).status_code == 200
        assert (await client.get("/dashboard-stats", headers=headers)).status_code == 200

        upload_ok = await client.post(
            "/upload-resume",
            headers=headers,
            files={"file": ("resume.pdf", b"%PDF-1.4 fake", "application/pdf")},
        )
        assert upload_ok.status_code == 200

        upload_bad = await client.post(
            "/upload-resume",
            headers=headers,
            files={"file": ("resume.txt", b"plain", "text/plain")},
        )
        assert upload_bad.status_code == 400


@pytest.mark.asyncio
async def test_user_isolation(app_module):
    """The original bug: user A and user B saw each other's data. Verify
    that two users with different JWT subjects see disjoint /jobs lists and
    disjoint profile rows."""
    main, fake = app_module
    transport = ASGITransport(app=main.app)

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # User A should see only their own job.
        a_jobs = await client.get("/jobs/session-1", headers=auth_headers(USER_A))
        assert a_jobs.status_code == 200
        a_data = a_jobs.json()
        assert len(a_data) == 1
        assert a_data[0]["id"] == "job-1"

        # User B should see only their own job.
        b_jobs = await client.get("/jobs/session-1", headers=auth_headers(USER_B))
        assert b_jobs.status_code == 200
        b_data = b_jobs.json()
        assert len(b_data) == 1
        assert b_data[0]["id"] == "job-2"

        # User B cannot read user A's specific job by id.
        b_specific = await client.get("/job/job-1", headers=auth_headers(USER_B))
        assert b_specific.status_code == 200
        assert b_specific.json() == {}

        # User A cannot mark user B's job as applied.
        a_apply_b = await client.post("/apply/job-2", headers=auth_headers(USER_A))
        assert a_apply_b.status_code == 200
        # And user B's job should remain unapplied.
        b_job_2 = next(j for j in fake.store["jobs"] if j["id"] == "job-2")
        assert b_job_2.get("applied") is not True

        # Profiles are scoped: user A sees theirs, user B sees none.
        a_profile = await client.get("/profile", headers=auth_headers(USER_A))
        assert a_profile.status_code == 200
        assert a_profile.json().get("name") == "Test User"

        b_profile = await client.get("/profile", headers=auth_headers(USER_B))
        assert b_profile.status_code == 200
        assert b_profile.json() == {}


def test_worker_signatures_accept_user_id():
    from workers.cover_worker import run_cover_letters
    from workers.resume_worker import run_resume_writer
    from workers.scoring_worker import run_scoring
    from workers.scraper_worker import run_scraper

    for fn in (run_scraper, run_scoring, run_cover_letters, run_resume_writer):
        sig = inspect.signature(fn)
        assert "session_id" in sig.parameters
        assert "user_id" in sig.parameters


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

    result = scraper_worker.run_scraper("session-smoke", USER_A)

    assert result["status"] == "completed"
    assert result["session_id"] == "session-smoke"
    assert result["jobs_scraped"] == 2
    assert result["jobs_saved"] >= 2

    saved = [
        j
        for j in fake_supabase.store["jobs"]
        if j.get("session_id") == "session-smoke"
    ]
    assert len(saved) >= 2
    # Every new row must carry the user_id we passed in.
    for job in saved:
        assert job.get("user_id") == str(USER_A)