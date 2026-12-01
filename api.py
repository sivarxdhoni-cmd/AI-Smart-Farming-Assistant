import os
import tempfile
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from config import AUDIO_OUTPUT_DIR, BASE_DIR, SUPPORTED_AUDIO_EXTENSIONS
from firebase_auth import get_current_user
from rag_pipeline import rag_pipeline
from voice_pipeline import process_voice_query

load_dotenv(BASE_DIR / ".env")

DEFAULT_ORIGINS = (
    "http://localhost:3000,http://127.0.0.1:3000,"
    "http://localhost:5173,http://127.0.0.1:5173"
)
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", DEFAULT_ORIGINS).split(",")
    if origin.strip()
]

app = FastAPI(
    title="AI Smart Farming Assistant API",
    description="Multilingual Agricultural RAG & Voice Assistant with Firebase Auth",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=10)
    preferred_language: Optional[str] = Field(default=None)


@app.get("/api/health")
def health_check():
    """Public health check endpoint."""
    return {"status": "ok", "service": "ai-smart-farming-assistant"}


@app.get("/api/me")
def get_authenticated_profile(current_user: dict = Depends(get_current_user)):
    """Verify Firebase token and return authenticated user claims."""
    return {"status": "authenticated", "user": current_user}


@app.post("/api/ask")
def ask_agricultural_question(
    payload: AskRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Protected RAG endpoint. Verifies Firebase ID token and delegates
    question answering to the existing rag_pipeline().
    """
    question = payload.question.strip()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty.",
        )

    result = rag_pipeline(question, top_k=payload.top_k)
    return {
        **result,
        "uid": current_user["uid"],
        "requested_language": payload.preferred_language,
    }


@app.post("/api/voice-query")
async def voice_query(
    audio: UploadFile = File(...),
    top_k: int = Form(default=5),
    output_format: str = Form(default="mp3"),
    language_hint: Optional[str] = Form(default=None),
    current_user: dict = Depends(get_current_user),
):
    """
    Protected Voice RAG endpoint. Accepts an uploaded audio file,
    runs Groq Whisper STT -> Language Detection -> RAG -> Sarvam AI TTS.
    """
    if not audio.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file must have a filename.",
        )

    suffix = Path(audio.filename).suffix.lower()
    if suffix not in SUPPORTED_AUDIO_EXTENSIONS:
        supported = ", ".join(sorted(SUPPORTED_AUDIO_EXTENSIONS))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported audio format '{suffix or 'none'}'. Supported: {supported}",
        )

    contents = await audio.read()
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file is empty.",
        )

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_file:
        tmp_file.write(contents)
        temp_audio_path = Path(tmp_file.name)

    try:
        result = process_voice_query(
            audio_path=temp_audio_path,
            top_k=top_k,
            output_format=output_format,
            language_hint=language_hint,
        )
    finally:
        if temp_audio_path.exists():
            temp_audio_path.unlink(missing_ok=True)

    audio_url = None
    if result.get("audio_path"):
        audio_filename = Path(result["audio_path"]).name
        audio_url = f"/api/audio/{audio_filename}"

    return {
        **result,
        "audio_url": audio_url,
        "uid": current_user["uid"],
    }


@app.get("/api/audio/{filename}")
def get_generated_audio(
    filename: str,
    current_user: dict = Depends(get_current_user),
):
    """Serve generated TTS audio files safely to authenticated users."""
    safe_name = Path(filename).name
    if safe_name != filename or ".." in filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid audio filename.",
        )

    target_path = (AUDIO_OUTPUT_DIR / safe_name).resolve()
    if AUDIO_OUTPUT_DIR.resolve() not in target_path.parents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid audio path.",
        )

    if not target_path.exists() or not target_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Audio file not found.",
        )

    media_type = "audio/wav" if target_path.suffix.lower() == ".wav" else "audio/mpeg"
    return FileResponse(path=target_path, media_type=media_type, filename=safe_name)
