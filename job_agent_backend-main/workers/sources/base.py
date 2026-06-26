def normalize_job(title, company, link, source):
    return {
        "title": title.strip(),
        "company": company.strip(),
        "link": link.strip(),
        "source": source
    }