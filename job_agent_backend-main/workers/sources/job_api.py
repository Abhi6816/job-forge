import os

import requests

from workers.profile_helper import get_search_profile
from .base import normalize_job

API_URL = "https://jsearch27.p.rapidapi.com/search"
API_HOST = "jsearch27.p.rapidapi.com"


def scrape() -> list[dict]:
    api_key = os.getenv("JSEARCH_API_KEY")
    if not api_key:
        print("JSEARCH_API_KEY not configured")
        return []

    profile = get_search_profile()
    query = (profile.get("job_keywords") or "software engineer").strip()
    location = (profile.get("location") or "").strip()

    q = f"{query} in {location}" if location else query

    headers = {
        "x-rapidapi-host": API_HOST,
        "x-rapidapi-key": api_key,
    }
    params = {
        "query": q,
        "page": "1",
        "num_pages": "1",
    }

    try:
        response = requests.get(API_URL, headers=headers, params=params, timeout=15)
        response.raise_for_status()
        payload = response.json()
    except Exception as exc:
        print(f"JSearch request failed: {exc}")
        return []

    jobs: list[dict] = []
    for raw in payload.get("data", [])[:25]:
        title = raw.get("job_title") or "Untitled Role"
        company = raw.get("employer_name") or "Unknown Company"
        link = raw.get("job_apply_link") or raw.get("job_google_link") or ""
        source = raw.get("job_publisher") or "jsearch"

        if not link:
            continue

        jobs.append(normalize_job(title, company, link, source))

    return jobs
