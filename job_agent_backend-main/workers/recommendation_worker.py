from db.supabase_client import supabase


def get_recommendations():
    jobs = supabase.table("jobs") \
        .select("*") \
        .order("score", desc=True) \
        .limit(10) \
        .execute().data

    return jobs