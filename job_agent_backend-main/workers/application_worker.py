from db.supabase_client import supabase


def mark_applied(job_id):
    supabase.table("jobs").update(
        {"applied": True}
    ).eq("id", job_id).execute()

    return {"status": "marked applied"}