from workers.session_worker import create_session
from workers.scraper_worker import run_scraper
from workers.scoring_worker import run_scoring


def run_orchestrator():
    session_id = create_session()

    print(f"Starting pipeline for session: {session_id}")

    scrape_result = run_scraper(session_id)
    score_result = run_scoring(session_id)

    return {
        "status": "completed",
        "session_id": session_id,
        "pipeline": {
            "scrape": scrape_result,
            "score": score_result,
        }
    }
