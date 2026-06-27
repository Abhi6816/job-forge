from uuid import UUID

from db.supabase_client import supabase


def mark_applied(job_id: str, user_id: UUID) -> dict:
    supabase.table("jobs").update(
        {"applied": True}
    ).eq("id", job_id).eq("user_id", str(user_id)).execute()

    return {"status": "marked applied"}