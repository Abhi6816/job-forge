import os
from openai import OpenAI
from db.supabase_client import supabase

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)


def score_job(job):
    profile = supabase.table("user_profile").select("*").limit(1).execute().data[0]

    prompt = f"""
    User skills: {profile['skills']}
    Desired role: {profile['role']}

    Job title: {job['title']}
    Company: {job['company']}

    Score match from 1 to 10.
    Return only number.
    """

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}]
    )

    try:
        score = int(response.choices[0].message.content.strip())
    except:
        score = 5

    return score