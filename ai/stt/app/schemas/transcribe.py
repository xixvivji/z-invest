from pydantic import BaseModel


class TranscribeResponse(BaseModel):
    file_name: str
    transcript_txt_path: str
    transcript_json_path: str
    transcript: str
    ai_insight_summary: str
