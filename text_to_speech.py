import base64
import io
import os
import wave
from pathlib import Path
from typing import Optional
from uuid import uuid4

import requests
from dotenv import load_dotenv

from config import AUDIO_OUTPUT_DIR, BASE_DIR

load_dotenv(BASE_DIR / ".env")

SARVAM_TTS_ENDPOINT = "https://api.sarvam.ai/text-to-speech"
DEFAULT_TTS_MODEL = "bulbul:v3"
MAX_TTS_CHARS = 2400

LANGUAGE_CODE_MAP = {
    "English": "en-IN",
    "Tamil": "ta-IN",
    "Hindi": "hi-IN",
    "Kannada": "kn-IN",
}

DEFAULT_SPEAKER_MAP = {
    "English": "shubh",
    "Tamil": "kavitha",
    "Hindi": "shubh",
    "Kannada": "kavitha",
}

SUPPORTED_OUTPUT_FORMATS = {"mp3", "wav"}


def _resolve_language_code(language: str) -> str:
    """Map a supported language name or BCP-47 code to Sarvam AI language_code."""
    if not isinstance(language, str) or not language.strip():
        raise ValueError("Target language must be a non-empty string.")

    cleaned = language.strip()
    if cleaned in LANGUAGE_CODE_MAP:
        return LANGUAGE_CODE_MAP[cleaned]

    for name, code in LANGUAGE_CODE_MAP.items():
        if cleaned.lower() in (name.lower(), code.lower()):
            return code

    raise ValueError(
        f"Unsupported TTS language: '{language}'. "
        "Supported languages: English, Tamil, Hindi, Kannada."
    )


def _resolve_speaker(language: str, speaker: Optional[str]) -> str:
    """Select an appropriate bulbul:v3 speaker for the target language."""
    if speaker and speaker.strip():
        return speaker.strip()

    for name in DEFAULT_SPEAKER_MAP:
        if language.strip().lower() in (name.lower(), LANGUAGE_CODE_MAP[name].lower()):
            return DEFAULT_SPEAKER_MAP[name]

    return "shubh"


def _split_text_for_tts(text: str, max_chars: int = MAX_TTS_CHARS) -> list[str]:
    """Split long text into chunks within Sarvam AI's per-request character limit."""
    cleaned = text.strip()
    if len(cleaned) <= max_chars:
        return [cleaned]

    chunks = []
    remaining = cleaned
    while remaining:
        if len(remaining) <= max_chars:
            chunks.append(remaining)
            break

        split_at = max(
            remaining.rfind(". ", 0, max_chars),
            remaining.rfind("। ", 0, max_chars),
            remaining.rfind("? ", 0, max_chars),
            remaining.rfind("! ", 0, max_chars),
            remaining.rfind("\n", 0, max_chars),
        )
        if split_at <= 0:
            split_at = remaining.rfind(" ", 0, max_chars)
        if split_at <= 0:
            split_at = max_chars
        else:
            split_at += 1

        chunks.append(remaining[:split_at].strip())
        remaining = remaining[split_at:].strip()

    return [chunk for chunk in chunks if chunk]


def _merge_wav_chunks(audio_chunks: list[bytes]) -> bytes:
    """Merge multiple WAV audio byte payloads into a single WAV payload."""
    if len(audio_chunks) == 1:
        return audio_chunks[0]

    output_buffer = io.BytesIO()
    params = None
    frames = []

    for chunk_bytes in audio_chunks:
        with wave.open(io.BytesIO(chunk_bytes), "rb") as wav_in:
            if params is None:
                params = wav_in.getparams()
            frames.append(wav_in.readframes(wav_in.getnframes()))

    with wave.open(output_buffer, "wb") as wav_out:
        wav_out.setparams(params)
        for frame_data in frames:
            wav_out.writeframes(frame_data)

    return output_buffer.getvalue()


def synthesize_speech(
    text: str,
    language: str = "English",
    output_path: Optional[str | Path] = None,
    output_format: str = "mp3",
    speaker: Optional[str] = None,
    timeout: int = 30,
) -> str:
    """
    Convert text into speech using Sarvam AI Bulbul TTS and save to an audio file.

    Returns:
        Absolute string path to the generated audio file.
    """
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Text for speech synthesis cannot be empty.")

    fmt = output_format.strip().lower()
    if fmt not in SUPPORTED_OUTPUT_FORMATS:
        supported = ", ".join(sorted(SUPPORTED_OUTPUT_FORMATS))
        raise ValueError(
            f"Unsupported output audio format '{output_format}'. "
            f"Supported formats: {supported}"
        )

    target_language_code = _resolve_language_code(language)
    selected_speaker = _resolve_speaker(language, speaker)

    api_key = os.getenv("SARVAM_API_KEY")
    if not api_key:
        raise ValueError("SARVAM_API_KEY is missing in environment or .env file.")

    tts_model = os.getenv("SARVAM_TTS_MODEL", DEFAULT_TTS_MODEL)
    headers = {
        "Content-Type": "application/json",
        "api-subscription-key": api_key,
    }

    text_chunks = _split_text_for_tts(text)
    audio_segments: list[bytes] = []

    for chunk in text_chunks:
        payload = {
            "text": chunk,
            "target_language_code": target_language_code,
            "model": tts_model,
            "speaker": selected_speaker,
            "output_audio_codec": fmt,
        }

        try:
            response = requests.post(
                SARVAM_TTS_ENDPOINT,
                headers=headers,
                json=payload,
                timeout=timeout,
            )
        except requests.RequestException as error:
            raise RuntimeError(
                f"Sarvam AI TTS request failed ({type(error).__name__})."
            ) from error

        if response.status_code != 200:
            raise RuntimeError(
                f"Sarvam AI TTS API error (HTTP {response.status_code})."
            )

        try:
            data = response.json()
        except ValueError as error:
            raise RuntimeError("Sarvam AI TTS returned invalid JSON.") from error

        audios = data.get("audios")
        if not isinstance(audios, list) or not audios or not isinstance(audios[0], str):
            raise RuntimeError("Sarvam AI TTS response missing audio payload.")

        try:
            audio_segments.append(base64.b64decode(audios[0]))
        except Exception as error:
            raise RuntimeError("Failed to decode Sarvam AI TTS audio payload.") from error

    if fmt == "wav":
        final_audio_bytes = _merge_wav_chunks(audio_segments)
    else:
        final_audio_bytes = b"".join(audio_segments)

    if output_path is not None:
        destination = Path(output_path)
        destination.parent.mkdir(parents=True, exist_ok=True)
    else:
        AUDIO_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        destination = AUDIO_OUTPUT_DIR / f"tts_{uuid4().hex[:12]}.{fmt}"

    destination.write_bytes(final_audio_bytes)
    return str(destination.resolve())
