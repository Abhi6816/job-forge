import os
from openai import OpenAI
from db.supabase_client import supabase

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)


def generate_cover_letter(job):
    profile = supabase.table("user_profile").select("*").limit(1).execute().data[0]

    prompt = f"""
    Write a professional cover letter.

    Candidate skills: {profile['skills']}
    Desired role: {profile['role']}
    Experience: {profile['experience']}

    Job title: {job['title']}
    Company: {job['company']}

    Keep it concise and personalized.
    """

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}]
    )

    return response.choices[0].message.content