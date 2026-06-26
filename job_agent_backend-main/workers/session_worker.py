import uuid
from db.supabase_client import supabase


def create_session():
    session_id = str(uuid.uuid4())

    supabase.table("sessions").insert({
        "id": session_id
    }).execute()

    return session_id