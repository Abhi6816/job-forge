import requests

from .base import normalize_job

URL = "https://remoteok.com/api"


def scrape() -> list[dict]:
    try:
        data = requests.get(URL, timeout=15).json()
    except Exception as exc:
        print(f"RemoteOK request failed: {exc}")
        return []

    jobs: list[dict] = []
    for item in data:
        if not isinstance(item, dict):
            continue

        title = item.get("position") or ""
        company = item.get("company") or ""
        link = item.get("url") or ""

        if not (title and company and link):
            continue

        jobs.append(normalize_job(title, company, link, "remoteok"))

    return jobs[:25]
