from uuid import UUID

from workers.scoring_worker import run_scoring
from workers.scraper_worker import run_scraper
from workers.session_worker import create_session


def run_orchestrator(user_id: UUID) -> dict:
    session_id = create_session(user_id)

    print(f"Starting pipeline for session: {session_id} (user: {user_id})")

    scrape_result = run_scraper(session_id, user_id)
    score_result = run_scoring(session_id, user_id)

    return {
        "status": "completed",
        "session_id": session_id,
        "pipeline": {
            "scrape": scrape_result,
            "score": score_result,
        }
    }