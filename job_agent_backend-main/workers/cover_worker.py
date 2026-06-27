from uuid import UUID

from agents.cover_letter_agent import generate_cover_letter
from db.supabase_client import supabase


def run_cover_letters(session_id: str, user_id: UUID) -> dict:
    user_id_str = str(user_id)

    jobs = (
        supabase.table("jobs")
        .select("*")
        .eq("user_id", user_id_str)
        .eq("session_id", session_id)
        .gte("score", 7)
        .is_("cover_letter", None)
        .execute()
        .data
    )

    generated = 0
    failed = 0

    for job in jobs:
        try:
            letter = generate_cover_letter(job)
            supabase.table("jobs").update(
                {"cover_letter": letter}
            ).eq("id", job["id"]).eq("user_id", user_id_str).execute()
            generated += 1
        except Exception as exc:
            print(f"Cover letter failed for job {job.get('id')}: {exc}")
            failed += 1

    return {
        "status": "completed",
        "session_id": session_id,
        "letters_generated": generated,
        "jobs_failed": failed,
    }