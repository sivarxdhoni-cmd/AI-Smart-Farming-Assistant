import argparse
from pathlib import Path
from typing import Optional

from language_detector import detect_language
from rag_pipeline import rag_pipeline
from speech_to_text import transcribe_audio_with_metadata
from text_to_speech import LANGUAGE_CODE_MAP, synthesize_speech

WHISPER_LANGUAGE_NORMALIZATION = {
    "english": "English",
    "en": "English",
    "tamil": "Tamil",
    "ta": "Tamil",
    "hindi": "Hindi",
    "hi": "Hindi",
    "kannada": "Kannada",
    "kn": "Kannada",
}


def _resolve_detected_language(
    transcribed_text: str,
    whisper_language: Optional[str],
) -> str:
    """Detect language from transcribed text, falling back to Whisper metadata if needed."""
    detected = detect_language(transcribed_text)
    if detected in LANGUAGE_CODE_MAP:
        return detected

    if isinstance(whisper_language, str):
        normalized = WHISPER_LANGUAGE_NORMALIZATION.get(
            whisper_language.strip().lower()
        )
        if normalized:
            return normalized

    return detected


def process_voice_query(
    audio_path: str | Path,
    top_k: int = 5,
    output_audio_path: Optional[str | Path] = None,
    output_format: str = "mp3",
    language_hint: Optional[str] = None,
) -> dict:
    """
    End-to-end multilingual voice RAG workflow:
    Audio -> Groq Whisper STT -> Language Detection -> RAG Pipeline -> Sarvam AI TTS.
    """
    # 1. Speech-to-Text
    try:
        stt_result = transcribe_audio_with_metadata(
            audio_path,
            language=language_hint,
        )
    except Exception as error:
        return {
            "status": "STT_ERROR",
            "transcribed_question": "",
            "detected_language": "Unknown",
            "answer": "",
            "audio_path": None,
            "sources": [],
            "page_numbers": [],
            "retrieval_info": {},
            "error": str(error),
        }

    transcribed_question = stt_result["text"]

    # 2. Language Detection
    detected_language = _resolve_detected_language(
        transcribed_question,
        stt_result.get("whisper_language"),
    )

    # 3. Existing RAG Pipeline
    rag_result = rag_pipeline(transcribed_question, top_k=top_k)
    answer = rag_result.get("answer", "")
    rag_language = rag_result.get("detected_language")
    final_language = (
        rag_language
        if rag_language in LANGUAGE_CODE_MAP
        else detected_language
    )
    tts_language = (
        final_language
        if final_language in LANGUAGE_CODE_MAP
        else "English"
    )

    # 4. Text-to-Speech
    if not isinstance(answer, str) or not answer.strip():
        return {
            "status": rag_result.get("status", "RAG_ERROR"),
            "transcribed_question": transcribed_question,
            "detected_language": final_language,
            "answer": answer,
            "audio_path": None,
            "sources": rag_result.get("sources", []),
            "page_numbers": rag_result.get("page_numbers", []),
            "retrieval_info": rag_result.get("retrieval_info", {}),
            "error": "No answer text available for speech synthesis.",
        }

    try:
        generated_audio_path = synthesize_speech(
            text=answer,
            language=tts_language,
            output_path=output_audio_path,
            output_format=output_format,
        )
    except Exception as error:
        return {
            "status": "TTS_ERROR",
            "transcribed_question": transcribed_question,
            "detected_language": final_language,
            "answer": answer,
            "audio_path": None,
            "sources": rag_result.get("sources", []),
            "page_numbers": rag_result.get("page_numbers", []),
            "retrieval_info": rag_result.get("retrieval_info", {}),
            "error": str(error),
        }

    return {
        "status": rag_result.get("status", "SUCCESS"),
        "transcribed_question": transcribed_question,
        "detected_language": final_language,
        "answer": answer,
        "audio_path": generated_audio_path,
        "sources": rag_result.get("sources", []),
        "page_numbers": rag_result.get("page_numbers", []),
        "retrieval_info": rag_result.get("retrieval_info", {}),
    }


def main():
    parser = argparse.ArgumentParser(
        description="Process a farmer voice query through STT -> RAG -> TTS."
    )
    parser.add_argument("audio_path", help="Path to input audio file (WAV, MP3, M4A, etc.)")
    parser.add_argument("--top-k", type=int, default=5, help="Number of chunks to retrieve")
    parser.add_argument("--output", dest="output_audio_path", default=None, help="Output audio file path")
    parser.add_argument("--format", dest="output_format", default="mp3", choices=["mp3", "wav"])
    parser.add_argument("--language", dest="language_hint", default=None, help="Optional language hint")
    args = parser.parse_args()

    result = process_voice_query(
        audio_path=args.audio_path,
        top_k=args.top_k,
        output_audio_path=args.output_audio_path,
        output_format=args.output_format,
        language_hint=args.language_hint,
    )

    print("Status:", result["status"])
    print("Transcribed Question:", result["transcribed_question"])
    print("Detected Language:", result["detected_language"])
    print("Answer:", result["answer"])
    print("Audio Path:", result["audio_path"])
    if result.get("error"):
        print("Error:", result["error"])


if __name__ == "__main__":
    main()
