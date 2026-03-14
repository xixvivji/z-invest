from __future__ import annotations

from pydantic import BaseModel


class TranscribeResponse(BaseModel):
    file_name: str
    transcript_txt_path: str
    transcript_json_path: str
    transcript: str
    ai_insight_summary_1: str
    ai_insight_summary_2: str
    ai_insight_summary_3: str
