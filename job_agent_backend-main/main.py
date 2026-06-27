import os
from io import BytesIO
from typing import Optional
from uuid import UUID

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, ConfigDict

from agents.cover_letter_agent import generate_cover_letter
from agents.resume_agent import rewrite_resume
from db.supabase_client import supabase
from orchestrator import run_orchestrator
from utils.auth import get_current_user
from utils.resume_parser import parse_docx, parse_pdf, structure_resume
from workers.application_worker import mark_applied
from workers.cover_worker import run_cover_letters
from workers.recommendation_worker import get_recommendations
from workers.resume_worker import run_resume_writer
from workers.scoring_worker import run_scoring
from workers.scraper_worker import run_scraper

app = FastAPI(title="AI Job Agent API")


def _parse_cors_origins() -> list[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "https://job-forge-ai.vercel.app,http://localhost:8080,http://127.0.0.1:8080",
    )
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or [
        "https://job-forge-ai.vercel.app",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ]


app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_cors_origins(),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = None
    skills: Optional[str] = None
    role: Optional[str] = None
    experience: Optional[str] = None
    job_keywords: Optional[str] = None
    location: Optional[str] = None
    remote: Optional[bool] = None
    resume_text: Optional[str] = None


@app.get("/")
def home() -> dict:
    return {"message": "Job Agent API running"}


@app.get("/profile")
def get_profile(user_id: UUID = Depends(get_current_user)) -> dict:
    try:
        data = (
            supabase.table("user_profile")
            .select("*")
            .eq("user_id", str(user_id))
            .limit(1)
            .execute()
            .data
        )
        return data[0] if data else {}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Profile fetch failed: {exc}") from exc


@app.post("/profile")
def update_profile(
    profile: ProfileUpdate,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    payload = profile.model_dump(exclude_none=True)

    if not payload:
        raise HTTPException(status_code=400, detail="No valid profile fields provided")

    user_id_str = str(user_id)
    payload["user_id"] = user_id_str

    try:
        existing = (
            supabase.table("user_profile")
            .select("id")
            .eq("user_id", user_id_str)
            .limit(1)
            .execute()
            .data
        )

        if existing:
            update_payload = {k: v for k, v in payload.items() if k != "user_id"}
            supabase.table("user_profile").update(update_payload).eq(
                "user_id", user_id_str
            ).execute()
        else:
            supabase.table("user_profile").insert(payload).execute()

        return {"status": "saved"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Profile save failed: {exc}") from exc


@app.post("/search")
def search(user_id: UUID = Depends(get_current_user)) -> dict:
    try:
        return run_orchestrator(user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Search pipeline failed: {exc}") from exc


@app.post("/scrape/{session_id}")
def scrape(
    session_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        return run_scraper(session_id, user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Scrape failed: {exc}") from exc


@app.post("/score/{session_id}")
def score(
    session_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        return run_scoring(session_id, user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {exc}") from exc


@app.post("/cover-letters/{session_id}")
def cover_letters(
    session_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        return run_cover_letters(session_id, user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Cover letter generation failed: {exc}") from exc


@app.post("/resume/{session_id}")
def resume(
    session_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        return run_resume_writer(session_id, user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Resume generation failed: {exc}") from exc


@app.get("/jobs/{session_id}")
def get_jobs(
    session_id: str,
    user_id: UUID = Depends(get_current_user),
) -> list[dict]:
    try:
        return (
            supabase.table("jobs")
            .select("*")
            .eq("user_id", str(user_id))
            .eq("session_id", session_id)
            .execute()
            .data
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Jobs fetch failed: {exc}") from exc


@app.get("/job/{job_id}")
def get_job(
    job_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        data = (
            supabase.table("jobs")
            .select("*")
            .eq("id", job_id)
            .eq("user_id", str(user_id))
            .limit(1)
            .execute()
            .data
        )
        return data[0] if data else {}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Job fetch failed: {exc}") from exc


@app.post("/job/{job_id}/generate")
def generate_job_documents(
    job_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    user_id_str = str(user_id)
    try:
        data = (
            supabase.table("jobs")
            .select("*")
            .eq("id", job_id)
            .eq("user_id", user_id_str)
            .limit(1)
            .execute()
            .data
        )
        if not data:
            raise HTTPException(status_code=404, detail="Job not found")

        job = data[0]
        updates: dict[str, str] = {}

        if not job.get("tailored_resume"):
            profile_data = (
                supabase.table("user_profile")
                .select("resume_text")
                .eq("user_id", user_id_str)
                .limit(1)
                .execute()
                .data
            )
            resume_text = (profile_data[0].get("resume_text") if profile_data else "") or ""
            structured_resume = structure_resume(resume_text) if resume_text else {"raw_text": ""}
            updates["tailored_resume"] = rewrite_resume(job, structured_resume)

        if not job.get("cover_letter"):
            updates["cover_letter"] = generate_cover_letter(job)

        if updates:
            supabase.table("jobs").update(updates).eq(
                "id", job_id
            ).eq("user_id", user_id_str).execute()

        refreshed = (
            supabase.table("jobs")
            .select("*")
            .eq("id", job_id)
            .eq("user_id", user_id_str)
            .limit(1)
            .execute()
            .data
        )
        return refreshed[0] if refreshed else {}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Document generation failed: {exc}") from exc


@app.post("/apply/{job_id}")
def apply(
    job_id: str,
    user_id: UUID = Depends(get_current_user),
) -> dict:
    try:
        return mark_applied(job_id, user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Apply update failed: {exc}") from exc


@app.get("/redirect/{job_id}")
def redirect(
    job_id: str,
    user_id: UUID = Depends(get_current_user),
):
    user_id_str = str(user_id)
    try:
        data = (
            supabase.table("jobs")
            .select("link")
            .eq("id", job_id)
            .eq("user_id", user_id_str)
            .limit(1)
            .execute()
            .data
        )
        if not data or not data[0].get("link"):
            raise HTTPException(status_code=404, detail="Job not found")

        supabase.table("jobs").update(
            {"applied": True}
        ).eq("id", job_id).eq("user_id", user_id_str).execute()
        return RedirectResponse(url=data[0]["link"])
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Redirect failed: {exc}") from exc


@app.get("/recommendations")
def recommendations(user_id: UUID = Depends(get_current_user)) -> list[dict]:
    try:
        return get_recommendations(user_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Recommendation fetch failed: {exc}") from exc


@app.get("/dashboard-stats")
def dashboard_stats(user_id: UUID = Depends(get_current_user)) -> dict:
    try:
        jobs = (
            supabase.table("jobs")
            .select("score, applied")
            .eq("user_id", str(user_id))
            .execute()
            .data
        )
        scores = [
            float(row["score"])
            for row in jobs
            if row.get("score") is not None and isinstance(row.get("score"), (int, float))
        ]
        jobs_matched = sum(1 for row in jobs if isinstance(row.get("score"), (int, float)) and row["score"] >= 7)
        applications = sum(1 for row in jobs if row.get("applied") is True)
        avg_score = round(sum(scores) / len(scores), 1) if scores else None

        return {
            "jobs_matched": jobs_matched,
            "applications": applications,
            "avg_ai_score": avg_score,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Stats fetch failed: {exc}") from exc


@app.get("/logs")
def logs(user_id: UUID = Depends(get_current_user)) -> list[dict]:
    try:
        return (
            supabase.table("agent_logs")
            .select("*")
            .eq("user_id", str(user_id))
            .order("created_at", desc=True)
            .execute()
            .data
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Log fetch failed: {exc}") from exc


@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    user_id: UUID = Depends(get_current_user),
) -> dict:
    filename = file.filename or ""
    if not filename:
        raise HTTPException(status_code=400, detail="Missing filename")

    user_id_str = str(user_id)

    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")

        if filename.lower().endswith(".pdf"):
            text = parse_pdf(BytesIO(content))
        elif filename.lower().endswith(".docx"):
            text = parse_docx(BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")

        existing = (
            supabase.table("user_profile")
            .select("id")
            .eq("user_id", user_id_str)
            .limit(1)
            .execute()
            .data
        )
        if existing:
            supabase.table("user_profile").update(
                {"resume_text": text}
            ).eq("user_id", user_id_str).execute()
        else:
            supabase.table("user_profile").insert(
                {"resume_text": text, "user_id": user_id_str}
            ).execute()

        return {"status": "resume uploaded"}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Resume upload failed: {exc}") from exc