from __future__ import annotations

import logging
from pathlib import Path

import requests
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from ai.stt.config import settings
from ai.stt.schemas import TranscribeResponse
from ai.stt.service import (
    ensure_runtime_dirs,
    summarize_transcript_with_llm,
    transcribe_media_file,
    write_transcript_files,
)

router = APIRouter(prefix="/ai/stt", tags=["stt"])
logger = logging.getLogger(__name__)


class SttUrlRequest(BaseModel):
    video_url: str


@router.post("/url", response_model=TranscribeResponse, summary="URL로부터 음성/영상 전사")
async def transcribe_from_url(request: SttUrlRequest) -> TranscribeResponse:
    uploads_dir, _ = ensure_runtime_dirs()
    filename = "stt_from_url.mp4"
    upload_path = uploads_dir / filename

    try:
        response = await run_in_threadpool(
            lambda: requests.get(request.video_url, timeout=120, stream=True)
        )
        response.raise_for_status()
        upload_path.write_bytes(response.content)
    except Exception as exc:
        logger.exception("Failed to download video from URL")
        raise HTTPException(status_code=400, detail=f"video download failed: {exc}") from exc

    try:
        transcript = await run_in_threadpool(transcribe_media_file, upload_path)
    except RuntimeError as exc:
        logger.exception("STT transcription runtime error for URL '%s'", request.video_url)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("STT transcription failed for URL '%s'", request.video_url)
        raise HTTPException(status_code=500, detail=f"transcription failed: {exc}") from exc

    summary_bullets = await summarize_transcript_with_llm(transcript)
    summaries = (summary_bullets + ["", "", ""])[:3]
    txt_path, json_path = write_transcript_files(
        filename,
        transcript,
        summaries[0],
        summaries[1],
        summaries[2],
    )

    return TranscribeResponse(
        file_name=filename,
        transcript_txt_path=str(txt_path),
        transcript_json_path=str(json_path),
        transcript=transcript,
        ai_insight_summary_1=summaries[0],
        ai_insight_summary_2=summaries[1],
        ai_insight_summary_3=summaries[2],
    )

@router.post("", response_model=TranscribeResponse, summary="음성/영상 파일 전사")
async def transcribe(file: UploadFile = File(...)) -> TranscribeResponse:
    uploads_dir, _ = ensure_runtime_dirs()
    if not file.filename:
        raise HTTPException(status_code=400, detail="file name is required")

    content = await file.read()
    max_size_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(content) > max_size_bytes:
        raise HTTPException(status_code=413, detail="file is too large")

    upload_path = uploads_dir / Path(file.filename).name
    upload_path.write_bytes(content)

    try:
        transcript = await run_in_threadpool(transcribe_media_file, upload_path)
    except RuntimeError as exc:
        logger.exception("STT transcription runtime error for file '%s'", file.filename)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("STT transcription failed for file '%s'", file.filename)
        raise HTTPException(status_code=500, detail=f"transcription failed: {exc}") from exc

    summary_bullets = await summarize_transcript_with_llm(transcript)
    summaries = (summary_bullets + ["", "", ""])[:3]
    txt_path, json_path = write_transcript_files(
        file.filename,
        transcript,
        summaries[0],
        summaries[1],
        summaries[2],
    )

    return TranscribeResponse(
        file_name=file.filename,
        transcript_txt_path=str(txt_path),
        transcript_json_path=str(json_path),
        transcript=transcript,
        ai_insight_summary_1=summaries[0],
        ai_insight_summary_2=summaries[1],
        ai_insight_summary_3=summaries[2],
    )
