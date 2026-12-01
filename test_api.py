import unittest
from unittest.mock import MagicMock, patch

import httpx

from api import app


class TestFastAPIFirebaseAuth(unittest.IsolatedAsyncioTestCase):
    async def test_health_endpoint_is_public(self):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    async def test_protected_endpoints_reject_missing_token(self):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            me_resp = await client.get("/api/me")
            ask_resp = await client.post("/api/ask", json={"question": "Rice pests?"})

        self.assertEqual(me_resp.status_code, 401)
        self.assertEqual(ask_resp.status_code, 401)

    @patch("firebase_auth.get_firebase_app")
    @patch("firebase_auth.auth.verify_id_token")
    async def test_invalid_firebase_token_returns_401(self, mock_verify, mock_app):
        mock_app.return_value = MagicMock()
        mock_verify.side_effect = ValueError("Invalid token")

        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get(
                "/api/me",
                headers={"Authorization": "Bearer invalid-token"},
            )
        self.assertEqual(response.status_code, 401)

    @patch("api.rag_pipeline")
    @patch("firebase_auth.get_firebase_app")
    @patch("firebase_auth.auth.verify_id_token")
    async def test_authenticated_ask_calls_rag_pipeline(
        self, mock_verify, mock_app, mock_rag
    ):
        mock_app.return_value = MagicMock()
        mock_verify.return_value = {
            "uid": "farmer-123",
            "email": "farmer@example.com",
            "name": "Ravi",
            "email_verified": True,
        }
        mock_rag.return_value = {
            "status": "SUCCESS",
            "question": "How to manage rice pests?",
            "detected_language": "English",
            "answer": "Monitor fields regularly and use recommended IPM practices.",
            "sources": [{"source": "crop_health_and_pest_monitoring.md", "pages": [1]}],
            "page_numbers": [1],
            "retrieval_info": {"accepted_results": 1},
        }

        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/api/ask",
                headers={"Authorization": "Bearer valid-firebase-token"},
                json={"question": "How to manage rice pests?", "top_k": 5},
            )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "SUCCESS")
        self.assertEqual(data["uid"], "farmer-123")
        self.assertEqual(data["detected_language"], "English")
        mock_rag.assert_called_once_with("How to manage rice pests?", top_k=5)


if __name__ == "__main__":
    unittest.main()
