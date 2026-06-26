from db.supabase_client import supabase
from workers.sources.job_api import scrape as scrape_job_api
from workers.sources.remotive import scrape as scrape_remotive


def safe_scrape(source_name: str, scrape_function):
    try:
        jobs = scrape_function() or []
        return jobs
    except Exception as exc:
        print(f"{source_name} scrape failed: {exc}")
        return []


def save_jobs(jobs: list[dict], session_id: str) -> int:
    if not jobs:
        return 0

    try:
        existing_data = supabase.table("jobs").select("link").execute().data
        existing_links = {row.get("link") for row in existing_data if row.get("link")}
    except Exception as exc:
        print(f"Failed to fetch existing jobs: {exc}")
        existing_links = set()

    seen_links = set(existing_links)
    inserted_count = 0

    for job in jobs:
        link = job.get("link")
        if not link or link in seen_links:
            continue

        job["session_id"] = session_id

        try:
            supabase.table("jobs").insert(job).execute()
            inserted_count += 1
            seen_links.add(link)
        except Exception as exc:
            print(f"Insert error for {link}: {exc}")

    return inserted_count


def run_scraper(session_id: str) -> dict:
    all_jobs: list[dict] = []

    all_jobs += safe_scrape("JSearch", scrape_job_api)
    all_jobs += safe_scrape("Remotive", scrape_remotive)

    inserted = save_jobs(all_jobs, session_id)

    return {
        "status": "completed",
        "session_id": session_id,
        "jobs_scraped": len(all_jobs),
        "jobs_saved": inserted,
    }
