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


def _stt_openai_model() -> str:
    model = settings.stt_openai_model or settings.openai_model
    return model.strip() if isinstance(model, str) else settings.openai_model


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


def _split_text_into_chunks(text: str, max_bullets: int = 3) -> list[str]:
    if not text:
        return []

    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return []

    sentences = [
        sentence.strip(" -*\u2022\t")
        for sentence in re.split(r"(?<=[.!?])\s+", normalized)
        if sentence.strip()
    ]
    if sentences:
        return sentences[:max_bullets]

    return [normalized]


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

    return _split_text_into_chunks(summary_text, max_bullets=max_bullets)


def _safe_response_preview(response: object, max_chars: int = 500) -> str:
    try:
        if hasattr(response, "model_dump_json"):
            text = response.model_dump_json(indent=2)
        elif hasattr(response, "model_dump"):
            text = json.dumps(response.model_dump(), ensure_ascii=False, indent=2)
        else:
            text = repr(response)
    except Exception:
        text = repr(response)

    text = text.strip()
    if len(text) > max_chars:
        return text[: max_chars - 3] + "..."
    return text


def _extract_response_output_text(response: object) -> str:
    direct_text = _normalize_summary(getattr(response, "output_text", ""))
    if direct_text:
        return direct_text

    fragments: list[str] = []
    for item in getattr(response, "output", []) or []:
        for content in getattr(item, "content", []) or []:
            text_value = getattr(content, "text", None)
            if isinstance(text_value, str) and text_value.strip():
                fragments.append(text_value.strip())
                continue

            annotations = getattr(content, "annotations", None)
            if isinstance(annotations, list):
                for annotation in annotations:
                    annotation_text = getattr(annotation, "text", None)
                    if isinstance(annotation_text, str) and annotation_text.strip():
                        fragments.append(annotation_text.strip())

    if fragments:
        return _normalize_summary("\n".join(fragments))

    return ""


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
    fallback_bullets = _split_text_into_chunks(transcript, max_bullets=3)
    if not transcript or transcript.startswith("[EMPTY]"):
        logger.info("Skipping LLM summary because transcript is empty")
        return fallback_bullets

    client = get_openai_client()
    if client is None:
        logger.warning("Skipping LLM summary because OPENAI_API_KEY is not configured")
        return fallback_bullets

    try:
        response = await asyncio.to_thread(
            client.responses.create,
            model=_stt_openai_model(),
            input=[
                {
                    "role": "system",
                    "content": (
                        "You summarize STT transcripts for a stock and investing app. "
                        "Be concise, factual, and output only Korean bullet points."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        "Summarize the following STT transcript into exactly 3 concise Korean bullet points.\n"
                        "Output format:\n"
                        "- (summary 1)\n"
                        "- (summary 2)\n"
                        "- (summary 3)\n\n"
                        "Rules:\n"
                        "1. Return exactly 3 bullets.\n"
                        "2. Each bullet should be one short sentence.\n"
                        "3. Prioritize stock names, numbers, price moves, catalysts, and risks.\n"
                        "4. Do not add a title, numbering, or extra commentary.\n\n"
                        f"Transcript:\n{transcript}"
                    ),
                },
            ],
            max_output_tokens=260,
        )
        summary_text = _extract_response_output_text(response)
        parsed_bullets = extract_summary_bullets(summary_text, max_bullets=3)
        if not parsed_bullets:
            logger.warning(
                "LLM summary response was empty or unparsable; falling back to transcript split. response=%s",
                _safe_response_preview(response),
            )
            return fallback_bullets

        logger.info("LLM summary generated successfully with model=%s", _stt_openai_model())
        return parsed_bullets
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
