import json
import os

from openai import OpenAI

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)


def rewrite_resume(job: dict, structured_resume: dict) -> str:
    if not os.getenv("GROQ_API_KEY"):
        return json.dumps(structured_resume, ensure_ascii=True)

    prompt = f"""
Rewrite this resume content to match the job while keeping facts truthful.
Return plain text sections.

Resume:
{json.dumps(structured_resume, ensure_ascii=True)}

Job title: {job.get('title', '')}
Company: {job.get('company', '')}
""".strip()

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )

    return (response.choices[0].message.content or "").strip()
