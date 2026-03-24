from __future__ import annotations

import asyncio
import json
import logging
import re
import sys
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from ai.stt.config import settings

logger = logging.getLogger(__name__)


def ensure_runtime_dirs() -> tuple[Path, Path]:
    uploads_dir = Path(settings.uploads_dir)
    output_dir = Path(settings.output_dir)
    uploads_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)
    return uploads_dir, output_dir


def build_output_paths(source_name: str) -> tuple[Path, Path]:
    _, output_dir = ensure_runtime_dirs()
    stem = Path(source_name).stem
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    txt_path = output_dir / f"{stem}_{timestamp}.txt"
    json_path = output_dir / f"{stem}_{timestamp}.json"
    return txt_path, json_path


def _normalize_summary(text: str, max_chars: int = 320) -> str:
    normalized = text.replace("\r\n", "\n").strip()
    if not normalized:
        return normalized

    lines = [re.sub(r"\s+", " ", line).strip() for line in normalized.split("\n")]
    lines = [line for line in lines if line]
    normalized = "\n".join(lines)

    if len(normalized) > max_chars:
        normalized = normalized[: max_chars - 3].rstrip() + "..."
    return normalized


def extract_summary_bullets(summary_text: str, max_bullets: int = 3) -> list[str]:
    if not summary_text:
        return []

    bullets: list[str] = []
    bullet_prefix = re.compile(r"^(\u2022|-|\*)\s+")
    ordered_prefix = re.compile(r"^\d+[.)]\s+")
    has_bullet_lines = False

    for raw_line in summary_text.split("\n"):
        line = raw_line.strip()
        if not line:
            continue
        if bullet_prefix.match(line) or ordered_prefix.match(line):
            has_bullet_lines = True
            line = bullet_prefix.sub("", line)
            line = ordered_prefix.sub("", line).strip()
            bullets.append(line)

    if has_bullet_lines and bullets:
        return bullets[:max_bullets]

    chunks = [
        chunk.strip()
        for chunk in re.split(r"[.!?]\s+|(?<=다)\.\s*|(?<=요)\.\s*", summary_text)
        if chunk.strip()
    ]
    return chunks[:max_bullets]


@lru_cache(maxsize=1)
def get_openai_client():
    if not settings.openai_api_key:
        return None

    try:
        from openai import OpenAI
    except ImportError as exc:
        raise RuntimeError(
            "openai package is not installed in this Python environment "
            f"({sys.executable}). Run: pip install -r ai/requirements.txt"
        ) from exc

    return OpenAI(
        api_key=settings.openai_api_key,
        base_url=settings.openai_base_url,
        timeout=settings.llm_timeout_sec,
    )


async def summarize_transcript_with_llm(transcript: str) -> list[str]:
    fallback_bullets = extract_summary_bullets(transcript, max_bullets=3)
    if not transcript or transcript.startswith("[EMPTY]"):
        return fallback_bullets

    client = get_openai_client()
    if client is None:
        return fallback_bullets

    try:
        response = await asyncio.to_thread(
            client.responses.create,
            model=settings.openai_model,
            input=[
                {
                    "role": "system",
                    "content": (
                        "You summarize STT transcripts for a stock/investing app. "
                        "Be concise, factual, and output only Korean bullet points."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        "다음 STT 원문을 한국어로 핵심만 요약해.\n"
                        "출력 형식은 반드시 아래 형식만 사용해:\n"
                        "• (핵심 요약 1)\n"
                        "• (핵심 요약 2)\n"
                        "• (핵심 요약 3)\n\n"
                        "규칙:\n"
                        "1) 정확히 3개 불릿만 작성\n"
                        "2) 각 불릿은 18~35자 내외의 짧은 문장\n"
                        "3) 종목명/숫자/전망/리스크 등 투자 판단 포인트 우선\n"
                        "4) 서론, 결론, 제목, 번호, 추가 문장 금지\n\n"
                        f"Transcript:\n{transcript}"
                    ),
                },
            ],
            max_output_tokens=260,
        )
        summary_text = _normalize_summary(getattr(response, "output_text", ""))
        parsed_bullets = extract_summary_bullets(summary_text, max_bullets=3)
        if not parsed_bullets:
            logger.warning("LLM summary response was empty or unparsable; falling back to transcript split")
        return parsed_bullets or fallback_bullets
    except Exception:
        logger.exception("LLM summarization failed; falling back to transcript split")
        return fallback_bullets


def write_transcript_files(
    source_name: str,
    transcript: str,
    summary_1: str,
    summary_2: str,
    summary_3: str,
) -> tuple[Path, Path]:
    txt_path, json_path = build_output_paths(source_name)
    txt_path.write_text(transcript, encoding="utf-8")
    json_path.write_text(
        json.dumps(
            {
                "file_name": source_name,
                "transcript": transcript,
                "ai_insight_summary_1": summary_1,
                "ai_insight_summary_2": summary_2,
                "ai_insight_summary_3": summary_3,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    return txt_path, json_path


@lru_cache(maxsize=4)
def _load_whisper_model(device: str, compute_type: str):
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise RuntimeError(
            "faster-whisper import failed in this Python environment "
            f"({sys.executable}): {exc}. Run: pip install -r ai/requirements.txt"
        ) from exc

    return WhisperModel(
        settings.whisper_model_size,
        device=device,
        compute_type=compute_type,
    )


def _build_transcript(segments) -> str:
    transcript = " ".join(segment.text.strip() for segment in segments if segment.text).strip()
    if not transcript:
        transcript = "[EMPTY] no speech recognized"
    return transcript


def _is_cuda_runtime_error(exc: RuntimeError) -> bool:
    error_message = str(exc).lower()
    return any(
        marker in error_message
        for marker in ("cublas", "cudnn", "cuda", "cudart", "curand", "cufft")
    )


def _transcribe_with_model(model, source_path: Path) -> str:
    segments, _ = model.transcribe(
        str(source_path),
        language=settings.whisper_language,
        vad_filter=True,
    )
    return _build_transcript(segments)


@lru_cache(maxsize=1)
def get_whisper_model():
    fallback_device = "cpu"
    fallback_compute_type = "int8"

    try:
        return _load_whisper_model(settings.whisper_device, settings.whisper_compute_type)
    except RuntimeError as exc:
        if (
            settings.whisper_device == fallback_device
            and settings.whisper_compute_type == fallback_compute_type
        ):
            raise RuntimeError(f"failed to initialize whisper model: {exc}") from exc

        logger.warning(
            "Whisper init failed with device=%s compute_type=%s. Falling back to %s/%s. Error: %s",
            settings.whisper_device,
            settings.whisper_compute_type,
            fallback_device,
            fallback_compute_type,
            exc,
        )
        return _load_whisper_model(fallback_device, fallback_compute_type)


def transcribe_media_file(source_path: Path) -> str:
    fallback_device = "cpu"
    fallback_compute_type = "int8"
    model = get_whisper_model()

    try:
        return _transcribe_with_model(model, source_path)
    except RuntimeError as exc:
        if (
            not _is_cuda_runtime_error(exc)
            or (
                settings.whisper_device == fallback_device
                and settings.whisper_compute_type == fallback_compute_type
            )
        ):
            raise

        logger.warning(
            "Whisper transcription failed with device=%s compute_type=%s. Retrying with %s/%s. Error: %s",
            settings.whisper_device,
            settings.whisper_compute_type,
            fallback_device,
            fallback_compute_type,
            exc,
        )
        fallback_model = _load_whisper_model(fallback_device, fallback_compute_type)
        return _transcribe_with_model(fallback_model, source_path)
