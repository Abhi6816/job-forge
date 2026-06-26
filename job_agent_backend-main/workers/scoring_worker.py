from agents.scoring_agent import score_job
from db.supabase_client import supabase


def run_scoring(session_id: str) -> dict:
    jobs = (
        supabase.table("jobs")
        .select("*")
        .eq("session_id", session_id)
        .is_("score", None)
        .execute()
        .data
    )

    scored = 0
    failed = 0

    for job in jobs:
        try:
            score = score_job(job)
            supabase.table("jobs").update({"score": score}).eq("id", job["id"]).execute()
            scored += 1
        except Exception as exc:
            print(f"Score failed for job {job.get('id')}: {exc}")
            failed += 1

    return {
        "status": "completed",
        "session_id": session_id,
        "jobs_scored": scored,
        "jobs_failed": failed,
    }
