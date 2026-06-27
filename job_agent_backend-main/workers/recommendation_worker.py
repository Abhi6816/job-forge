from uuid import UUID

from db.supabase_client import supabase


def get_recommendations(user_id: UUID) -> list[dict]:
    jobs = (
        supabase.table("jobs")
        .select("*")
        .eq("user_id", str(user_id))
        .order("score", desc=True)
        .limit(10)
        .execute()
        .data
    )

    return jobs