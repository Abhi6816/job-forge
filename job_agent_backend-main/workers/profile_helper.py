from db.supabase_client import supabase


def get_search_profile():
    data = supabase.table("user_profile").select("*").limit(1).execute().data
    return data[0] if data else {}