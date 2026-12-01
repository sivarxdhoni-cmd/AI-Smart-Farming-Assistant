import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

import firebase_config


class TestFirebaseConfig(unittest.TestCase):
    def setUp(self):
        self._orig_apps = dict(firebase_config.firebase_admin._apps)
        firebase_config.firebase_admin._apps.clear()

    def tearDown(self):
        firebase_config.firebase_admin._apps.clear()
        firebase_config.firebase_admin._apps.update(self._orig_apps)

    @patch.dict(
        os.environ,
        {
            "FIREBASE_SERVICE_ACCOUNT_PATH": "",
            "FIREBASE_SERVICE_ACCOUNT_JSON": "",
            "FIREBASE_PROJECT_ID": "",
        },
        clear=False,
    )
    def test_missing_credentials_raises_value_error(self):
        with self.assertRaises(ValueError):
            firebase_config.get_firebase_app()

    @patch.dict(
        os.environ,
        {
            "FIREBASE_SERVICE_ACCOUNT_PATH": "non_existent_key.json",
            "FIREBASE_SERVICE_ACCOUNT_JSON": "",
            "FIREBASE_PROJECT_ID": "",
        },
        clear=False,
    )
    def test_missing_service_account_file_raises_file_not_found(self):
        with self.assertRaises(FileNotFoundError):
            firebase_config.get_firebase_app()

    @patch("firebase_config.firebase_admin.initialize_app")
    @patch("firebase_config.credentials.Certificate")
    def test_valid_service_account_path_initializes_app(
        self, mock_cert, mock_init_app
    ):
        with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as tmp:
            tmp.write(b'{"type": "service_account"}')
            tmp_path = tmp.name

        try:
            mock_cert.return_value = MagicMock()
            mock_init_app.return_value = MagicMock()

            with patch.dict(
                os.environ,
                {
                    "FIREBASE_SERVICE_ACCOUNT_PATH": tmp_path,
                    "FIREBASE_PROJECT_ID": "smart-farming-test",
                },
                clear=False,
            ):
                app = firebase_config.get_firebase_app()
                self.assertIsNotNone(app)
                mock_cert.assert_called_once_with(str(Path(tmp_path)))
                mock_init_app.assert_called_once()
        finally:
            os.unlink(tmp_path)


if __name__ == "__main__":
    unittest.main()
