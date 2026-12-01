import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from groq import Groq

from config import (
    BASE_DIR,
    MAX_AUDIO_FILE_SIZE_BYTES,
    SUPPORTED_AUDIO_EXTENSIONS,
)

load_dotenv(BASE_DIR / ".env")

DEFAULT_STT_MODEL = "whisper-large-v3-turbo"

LANGUAGE_HINT_MAP = {
    "english": "en",
    "en": "en",
    "tamil": "ta",
    "ta": "ta",
    "hindi": "hi",
    "hi": "hi",
    "kannada": "kn",
    "kn": "kn",
}


def _normalize_language_hint(language: Optional[str]) -> Optional[str]:
    """Normalize a language name or ISO-639-1 code for Groq Whisper."""
    if not language:
        return None
    normalized = language.strip().lower()
    if normalized not in LANGUAGE_HINT_MAP:
        raise ValueError(
            f"Unsupported STT language hint: '{language}'. "
            "Supported languages: English, Tamil, Hindi, Kannada."
        )
    return LANGUAGE_HINT_MAP[normalized]


def validate_audio_file(audio_path) -> Path:
    """Validate that the audio file exists, is non-empty, and has a supported format."""
    if not audio_path or not isinstance(audio_path, (str, Path)):
        raise ValueError("Audio path must be a non-empty file path.")

    path = Path(audio_path)

    if not path.exists():
        raise FileNotFoundError(f"Audio file not found: {path}")

    if not path.is_file():
        raise ValueError(f"Audio path is not a file: {path}")

    extension = path.suffix.lower()
    if extension not in SUPPORTED_AUDIO_EXTENSIONS:
        supported = ", ".join(sorted(SUPPORTED_AUDIO_EXTENSIONS))
        raise ValueError(
            f"Unsupported audio format '{extension or 'none'}'. "
            f"Supported formats: {supported}"
        )

    file_size = path.stat().st_size
    if file_size == 0:
        raise ValueError(f"Audio file is empty: {path}")

    if file_size > MAX_AUDIO_FILE_SIZE_BYTES:
        max_mb = MAX_AUDIO_FILE_SIZE_BYTES // (1024 * 1024)
        raise ValueError(
            f"Audio file exceeds maximum allowed size of {max_mb} MB."
        )

    return path


def transcribe_audio_with_metadata(
    audio_path,
    language: Optional[str] = None,
) -> dict:
    """
    Transcribe an audio file using Groq Whisper API and return text + metadata.

    Returns:
        dict with keys: "text", "whisper_language", "model"
    """
    path = validate_audio_file(audio_path)
    language_code = _normalize_language_hint(language)

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is missing in environment or .env file.")

    stt_model = os.getenv("GROQ_STT_MODEL", DEFAULT_STT_MODEL)

    client = Groq(api_key=api_key)
    try:
        audio_bytes = path.read_bytes()
        request_kwargs = {
            "file": (path.name, audio_bytes),
            "model": stt_model,
            "response_format": "verbose_json",
            "temperature": 0.0,
        }
        if language_code:
            request_kwargs["language"] = language_code

        response = client.audio.transcriptions.create(**request_kwargs)
    except Exception as error:
        raise RuntimeError(
            f"Groq Speech-to-Text failed ({type(error).__name__})."
        ) from error
    finally:
        client.close()

    text = getattr(response, "text", None)
    if text is None and isinstance(response, dict):
        text = response.get("text")

    if not isinstance(text, str) or not text.strip():
        raise RuntimeError("Empty transcription received from Groq Whisper.")

    whisper_language = getattr(response, "language", None)
    if whisper_language is None and isinstance(response, dict):
        whisper_language = response.get("language")

    return {
        "text": text.strip(),
        "whisper_language": whisper_language,
        "model": stt_model,
    }


def transcribe_audio(audio_path, language: Optional[str] = None) -> str:
    """Transcribe an audio file using Groq Whisper API and return the text."""
    result = transcribe_audio_with_metadata(audio_path, language=language)
    return result["text"]
