import requests
from .base import normalize_job

URL = "https://remotive.com/api/remote-jobs"


def scrape():
    data = requests.get(URL).json()
    jobs = []

    for job in data["jobs"][:10]:
        jobs.append(
            normalize_job(
                job["title"],
                job["company_name"],
                job["url"],
                "remotive"
            )
        )

    return jobs