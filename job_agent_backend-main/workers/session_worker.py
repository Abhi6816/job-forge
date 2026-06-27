import uuid
from uuid import UUID

from db.supabase_client import supabase


def create_session(user_id: UUID) -> str:
    session_id = str(uuid.uuid4())

    supabase.table("sessions").insert({
        "id": session_id,
        "user_id": str(user_id),
    }).execute()

    return session_id