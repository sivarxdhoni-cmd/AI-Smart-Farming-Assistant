import base64
import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from speech_to_text import transcribe_audio, validate_audio_file
from text_to_speech import synthesize_speech
from voice_pipeline import process_voice_query


class TestVoicePipeline(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.tmp_path = Path(self.temp_dir.name)
        self.sample_audio = self.tmp_path / "sample.wav"
        self.sample_audio.write_bytes(b"RIFF\x24\x00\x00\x00WAVEfmt ")

    def tearDown(self):
        self.temp_dir.cleanup()

    def _mock_tts_response(self, payload_bytes: bytes = b"ID3mockmp3data"):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "request_id": "req-123",
            "audios": [base64.b64encode(payload_bytes).decode("ascii")],
        }
        return mock_response

    def test_missing_audio_file(self):
        missing_path = self.tmp_path / "does_not_exist.wav"
        with self.assertRaises(FileNotFoundError):
            validate_audio_file(missing_path)

        result = process_voice_query(missing_path)
        self.assertEqual(result["status"], "STT_ERROR")
        self.assertIsNone(result["audio_path"])
        self.assertIn("not found", result["error"].lower())

    def test_invalid_empty_audio_file(self):
        empty_file = self.tmp_path / "empty.wav"
        empty_file.write_bytes(b"")
        with self.assertRaises(ValueError):
            validate_audio_file(empty_file)

        result = process_voice_query(empty_file)
        self.assertEqual(result["status"], "STT_ERROR")
        self.assertIn("empty", result["error"].lower())

    def test_invalid_directory_as_audio_file(self):
        with self.assertRaises(ValueError):
            validate_audio_file(self.tmp_path)

    def test_unsupported_audio_format(self):
        unsupported_file = self.tmp_path / "notes.txt"
        unsupported_file.write_text("not audio", encoding="utf-8")
        with self.assertRaises(ValueError):
            validate_audio_file(unsupported_file)

        result = process_voice_query(unsupported_file)
        self.assertEqual(result["status"], "STT_ERROR")
        self.assertIn("unsupported audio format", result["error"].lower())

    @patch.dict(os.environ, {"GROQ_API_KEY": "test-groq-key"})
    @patch("speech_to_text.Groq")
    def test_stt_api_failure(self, mock_groq_cls):
        mock_client = MagicMock()
        mock_client.audio.transcriptions.create.side_effect = ConnectionError("API down")
        mock_groq_cls.return_value = mock_client

        with self.assertRaises(RuntimeError) as ctx:
            transcribe_audio(self.sample_audio)

        self.assertNotIn("test-groq-key", str(ctx.exception))

        result = process_voice_query(self.sample_audio)
        self.assertEqual(result["status"], "STT_ERROR")
        self.assertIsNone(result["audio_path"])
        self.assertNotIn("test-groq-key", result["error"])

    @patch.dict(
        os.environ,
        {"GROQ_API_KEY": "test-groq-key", "SARVAM_API_KEY": "test-sarvam-key"},
    )
    @patch("text_to_speech.requests.post")
    @patch("voice_pipeline.rag_pipeline")
    @patch("speech_to_text.Groq")
    def test_tts_api_failure(self, mock_groq_cls, mock_rag, mock_post):
        mock_client = MagicMock()
        mock_client.audio.transcriptions.create.return_value = SimpleNamespace(
            text="What are the major pests affecting rice?",
            language="english",
        )
        mock_groq_cls.return_value = mock_client

        mock_rag.return_value = {
            "status": "SUCCESS",
            "question": "What are the major pests affecting rice?",
            "detected_language": "English",
            "answer": "Major rice pests include stem borer and brown planthopper.",
            "sources": [{"source": "crop_health_and_pest_monitoring.md", "pages": []}],
            "page_numbers": [],
            "retrieval_info": {"accepted_results": 1},
        }

        bad_response = MagicMock()
        bad_response.status_code = 502
        mock_post.return_value = bad_response

        result = process_voice_query(self.sample_audio)
        self.assertEqual(result["status"], "TTS_ERROR")
        self.assertEqual(result["detected_language"], "English")
        self.assertEqual(
            result["transcribed_question"],
            "What are the major pests affecting rice?",
        )
        self.assertIn("stem borer", result["answer"])
        self.assertIsNone(result["audio_path"])
        self.assertNotIn("test-sarvam-key", result["error"])

    @patch.dict(
        os.environ,
        {"GROQ_API_KEY": "test-groq-key", "SARVAM_API_KEY": "test-sarvam-key"},
    )
    @patch("text_to_speech.requests.post")
    @patch("voice_pipeline.rag_pipeline")
    @patch("speech_to_text.Groq")
    def test_multilingual_complete_voice_pipeline(
        self, mock_groq_cls, mock_rag, mock_post
    ):
        cases = [
            {
                "name": "English",
                "whisper_lang": "english",
                "expected_bcp47": "en-IN",
                "question": "What are the major pests affecting rice?",
                "answer": "Major pests affecting rice include stem borer and leaf folder.",
            },
            {
                "name": "Tamil",
                "whisper_lang": "tamil",
                "expected_bcp47": "ta-IN",
                "question": "நெல் பயிரில் முக்கியமான பூச்சிகள் எவை?",
                "answer": "நெல் பயிரில் தண்டுத் துளைப்பான் மற்றும் இலை சுருட்டுப் புழு முக்கியமான பூச்சிகளாகும்.",
            },
            {
                "name": "Hindi",
                "whisper_lang": "hindi",
                "expected_bcp47": "hi-IN",
                "question": "धान की फसल में प्रमुख कीट कौन से हैं?",
                "answer": "धान की फसल में तना छेदक और भूरा फुदका प्रमुख कीट हैं।",
            },
            {
                "name": "Kannada",
                "whisper_lang": "kannada",
                "expected_bcp47": "kn-IN",
                "question": "ಭತ್ತದ ಬೆಳೆಯಲ್ಲಿ ಪ್ರಮುಖ ಕೀಟಗಳು ಯಾವುವು?",
                "answer": "ಭತ್ತದ ಬೆಳೆಯಲ್ಲಿ ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು ಮತ್ತು ಎಲೆ ಸುರುಳಿ ಹುಳು ಪ್ರಮುಖ ಕೀಟಗಳಾಗಿವೆ.",
            },
        ]

        mock_client = MagicMock()
        mock_groq_cls.return_value = mock_client
        mock_post.return_value = self._mock_tts_response(b"ID3testaudio")

        for case in cases:
            with self.subTest(language=case["name"]):
                mock_client.audio.transcriptions.create.return_value = SimpleNamespace(
                    text=case["question"],
                    language=case["whisper_lang"],
                )
                mock_rag.return_value = {
                    "status": "SUCCESS",
                    "question": case["question"],
                    "detected_language": case["name"],
                    "answer": case["answer"],
                    "sources": [{"source": "test_source.md", "pages": [1]}],
                    "page_numbers": [1],
                    "retrieval_info": {"accepted_results": 1},
                }

                output_file = self.tmp_path / f"out_{case['name'].lower()}.mp3"
                result = process_voice_query(
                    self.sample_audio,
                    output_audio_path=output_file,
                    output_format="mp3",
                )

                self.assertEqual(result["status"], "SUCCESS")
                self.assertEqual(result["transcribed_question"], case["question"])
                self.assertEqual(result["detected_language"], case["name"])
                self.assertEqual(result["answer"], case["answer"])
                self.assertEqual(Path(result["audio_path"]), output_file.resolve())
                self.assertTrue(output_file.exists())
                self.assertEqual(output_file.read_bytes(), b"ID3testaudio")

                # Verify Sarvam AI TTS received the right BCP-47 language code
                last_call_kwargs = mock_post.call_args.kwargs
                self.assertEqual(
                    last_call_kwargs["json"]["target_language_code"],
                    case["expected_bcp47"],
                )
                self.assertEqual(last_call_kwargs["json"]["model"], "bulbul:v3")

    @patch.dict(os.environ, {"SARVAM_API_KEY": "test-sarvam-key"})
    @patch("text_to_speech.requests.post")
    def test_synthesize_speech_direct_mp3(self, mock_post):
        mock_post.return_value = self._mock_tts_response(b"MP3BYTES")
        out_path = self.tmp_path / "direct.mp3"

        saved_path = synthesize_speech(
            text="நெல் பயிர் பராமரிப்பு",
            language="Tamil",
            output_path=out_path,
            output_format="mp3",
        )

        self.assertEqual(Path(saved_path), out_path.resolve())
        self.assertEqual(out_path.read_bytes(), b"MP3BYTES")


if __name__ == "__main__":
    unittest.main()
