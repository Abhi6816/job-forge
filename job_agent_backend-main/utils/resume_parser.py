from typing import BinaryIO

import docx
import pdfplumber


def parse_pdf(file_obj: BinaryIO) -> str:
    file_obj.seek(0)
    text_parts: list[str] = []

    with pdfplumber.open(file_obj) as pdf:
        for page in pdf.pages:
            text_parts.append(page.extract_text() or "")

    return "\n".join(text_parts).strip()


def parse_docx(file_obj: BinaryIO) -> str:
    file_obj.seek(0)
    document = docx.Document(file_obj)
    return "\n".join(paragraph.text for paragraph in document.paragraphs if paragraph.text).strip()


def structure_resume(text: str) -> dict:
    sections = {
        "summary": "",
        "skills": "",
        "experience": "",
        "projects": "",
        "education": "",
    }

    current = None

    for raw_line in text.split("\n"):
        line = raw_line.strip()
        lowered = line.lower()

        if "summary" in lowered:
            current = "summary"
        elif "skills" in lowered:
            current = "skills"
        elif "experience" in lowered:
            current = "experience"
        elif "projects" in lowered:
            current = "projects"
        elif "education" in lowered:
            current = "education"
        elif current and line:
            sections[current] += f"{line}\n"

    return {key: value.strip() for key, value in sections.items()}
