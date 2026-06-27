from uuid import UUID

from db.supabase_client import supabase


def get_search_profile(user_id: UUID) -> dict:
    data = (
        supabase.table("user_profile")
        .select("*")
        .eq("user_id", str(user_id))
        .limit(1)
        .execute()
        .data
    )
    return data[0] if data else {}