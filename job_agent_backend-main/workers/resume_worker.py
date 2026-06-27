from uuid import UUID

from agents.resume_agent import rewrite_resume
from db.supabase_client import supabase
from utils.resume_parser import structure_resume


def run_resume_writer(session_id: str, user_id: UUID) -> dict:
    user_id_str = str(user_id)

    jobs = (
        supabase.table("jobs")
        .select("*")
        .eq("user_id", user_id_str)
        .eq("session_id", session_id)
        .gte("score", 7)
        .is_("tailored_resume", None)
        .execute()
        .data
    )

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

    generated = 0
    failed = 0

    for job in jobs:
        try:
            tailored_resume = rewrite_resume(job, structured_resume)
            supabase.table("jobs").update(
                {"tailored_resume": tailored_resume}
            ).eq("id", job["id"]).eq("user_id", user_id_str).execute()
            generated += 1
        except Exception as exc:
            print(f"Resume rewrite failed for job {job.get('id')}: {exc}")
            failed += 1

    return {
        "status": "completed",
        "session_id": session_id,
        "resumes_generated": generated,
        "jobs_failed": failed,
    }