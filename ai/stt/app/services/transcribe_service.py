import json
import re
import subprocess
import sys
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


def _normalize_summary(text: str, max_chars: int = 320) -> str:
    normalized = text.replace("\r\n", "\n").strip()
    if not normalized:
        return normalized

    # Keep bullet layout while trimming noisy spacing.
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

    # If the input is plain paragraph text, split it into sentence-level bullets.
    if not bullets:
        chunks = [
            chunk.strip()
            for chunk in re.split(r"[.!?]\s+|(?<=다)\.\s*|(?<=요)\.\s*", summary_text)
            if chunk.strip()
        ]
        bullets = chunks

    return bullets[:max_bullets]


def format_bullet_summary(lines: list[str]) -> str:
    cleaned = [line.strip() for line in lines if line and line.strip()]
    if not cleaned:
        return ""
    return "\n".join(f"\u2022 {line}" for line in cleaned)


@lru_cache(maxsize=1)
def get_openai_client():
    if not settings.openai_api_key:
        return None

    try:
        from openai import AsyncOpenAI
    except ImportError as exc:
        raise RuntimeError(
            "openai package is not installed in this Python environment "
            f"({sys.executable}). Run: pip install -r requirements.txt"
        ) from exc

    return AsyncOpenAI(
        api_key=settings.openai_api_key,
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
        response = await client.responses.create(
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
                        "\ub2e4\uc74c STT \uc6d0\ubb38\uc744 \ud55c\uad6d\uc5b4\ub85c \ud575\uc2ec\ub9cc \uc694\uc57d\ud574.\n"
                        "\ucd9c\ub825 \ud615\uc2dd\uc740 \ubc18\ub4dc\uc2dc \uc544\ub798 \ud615\uc2dd\ub9cc \uc0ac\uc6a9\ud574:\n"
                        "\u2022 (\ud575\uc2ec \uc694\uc57d 1)\n"
                        "\u2022 (\ud575\uc2ec \uc694\uc57d 2)\n"
                        "\u2022 (\ud575\uc2ec \uc694\uc57d 3)\n\n"
                        "\uaddc\uce59:\n"
                        "1) \uc815\ud655\ud788 3\uac1c \ubd88\ub9bf\ub9cc \uc791\uc131\n"
                        "2) \uac01 \ubd88\ub9bf\uc740 18~35\uc790 \ub0b4\uc678\uc758 \uc9e7\uc740 \ubb38\uc7a5\n"
                        "3) \uc885\ubaa9\uba85/\uc22b\uc790/\uc804\ub9dd/\ub9ac\uc2a4\ud06c \ub4f1 \ud22c\uc790 \ud310\ub2e8 \ud3ec\uc778\ud2b8 \uc6b0\uc120\n"
                        "4) \uc11c\ub860, \uacb0\ub860, \uc81c\ubaa9, \ubc88\ud638, \ucd94\uac00 \ubb38\uc7a5 \uae08\uc9c0\n\n"
                        f"Transcript:\n{transcript}"
                    ),
                },
            ],
            max_output_tokens=260,
        )
        summary_text = _normalize_summary(getattr(response, "output_text", ""))
        parsed_bullets = extract_summary_bullets(summary_text, max_bullets=3)
        return parsed_bullets or fallback_bullets
    except Exception:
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
        raise RuntimeError(
            "faster-whisper import failed in this Python environment "
            f"({sys.executable}): {exc}. Run: pip install -r requirements.txt"
        ) from exc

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
