import json
import re
import subprocess
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from app.core.config import settings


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


def summarize_transcript(transcript: str, max_chars: int = 180) -> str:
    if not transcript or transcript.startswith("[EMPTY]"):
        return "No speech was recognized, so summary could not be generated."

    chunks = [
        chunk.strip()
        for chunk in transcript.replace("?", ".").replace("!", ".").split(".")
        if chunk.strip()
    ]
    summary = ". ".join(chunks[:2]).strip()
    if not summary:
        summary = transcript.strip()
    if len(summary) > max_chars:
        summary = summary[: max_chars - 1].rstrip() + "..."
    if not summary.endswith("."):
        summary += "."
    return summary


def _normalize_summary(text: str, max_chars: int = 220) -> str:
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return normalized
    if len(normalized) > max_chars:
        normalized = normalized[: max_chars - 3].rstrip() + "..."
    return normalized


@lru_cache(maxsize=1)
def get_openai_client():
    if not settings.openai_api_key:
        return None

    try:
        from openai import AsyncOpenAI
    except ImportError as exc:
        raise RuntimeError("openai package is not installed. Run: pip install -r requirements.txt") from exc

    return AsyncOpenAI(
        api_key=settings.openai_api_key,
        timeout=settings.llm_timeout_sec,
    )


async def summarize_transcript_with_llm(transcript: str) -> str:
    fallback_summary = summarize_transcript(transcript)
    if not transcript or transcript.startswith("[EMPTY]"):
        return fallback_summary

    client = get_openai_client()
    if client is None:
        return fallback_summary

    try:
        response = await client.responses.create(
            model=settings.openai_model,
            input=[
                {
                    "role": "system",
                    "content": "You summarize STT transcripts for a stock/investing app. Be concise and factual.",
                },
                {
                    "role": "user",
                    "content": (
                        "Summarize the transcript in Korean in 2 sentences and include 3 short bullet points "
                        "for key takeaways.\n\n"
                        f"Transcript:\n{transcript}"
                    ),
                },
            ],
            max_output_tokens=220,
        )
        summary_text = _normalize_summary(getattr(response, "output_text", ""))
        return summary_text or fallback_summary
    except Exception:
        return fallback_summary


def write_transcript_files(source_name: str, transcript: str, summary: str) -> tuple[Path, Path]:
    txt_path, json_path = build_output_paths(source_name)
    txt_path.write_text(transcript, encoding="utf-8")
    json_path.write_text(
        json.dumps(
            {
                "file_name": source_name,
                "transcript": transcript,
                "ai_insight_summary": summary,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    return txt_path, json_path


def extract_wav_from_media(source_path: Path) -> Path:
    wav_path = source_path.with_suffix(".wav")
    command = [
        "ffmpeg",
        "-y",
        "-i",
        str(source_path),
        "-ac",
        "1",
        "-ar",
        "16000",
        str(wav_path),
    ]
    try:
        subprocess.run(command, check=True, capture_output=True)
    except FileNotFoundError as exc:
        raise RuntimeError("ffmpeg is not installed or not found in PATH.") from exc
    except subprocess.CalledProcessError as exc:
        stderr = exc.stderr.decode("utf-8", errors="ignore") if exc.stderr else "unknown ffmpeg error"
        raise RuntimeError(f"ffmpeg failed to extract audio: {stderr}") from exc
    return wav_path


@lru_cache(maxsize=1)
def get_whisper_model():
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise RuntimeError("faster-whisper is not installed. Run: pip install -r requirements.txt") from exc

    return WhisperModel(
        settings.whisper_model_size,
        device=settings.whisper_device,
        compute_type=settings.whisper_compute_type,
    )


def transcribe_media_file(source_path: Path) -> str:
    wav_path = extract_wav_from_media(source_path)
    try:
        model = get_whisper_model()
        segments, _ = model.transcribe(
            str(wav_path),
            language=settings.whisper_language,
            vad_filter=True,
        )
        transcript = " ".join(segment.text.strip() for segment in segments if segment.text).strip()
        if not transcript:
            transcript = "[EMPTY] no speech recognized"
        return transcript
    finally:
        if wav_path.exists():
            wav_path.unlink()
