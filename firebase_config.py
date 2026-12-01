import json
import os
from pathlib import Path

import firebase_admin
from dotenv import load_dotenv
from firebase_admin import credentials, firestore

from config import BASE_DIR

load_dotenv(BASE_DIR / ".env")


def _resolve_service_account_path(raw_path: str) -> Path:
    """Resolve relative or absolute service account path against BASE_DIR."""
    candidate = Path(raw_path)
    if not candidate.is_absolute():
        candidate = BASE_DIR / candidate
    return candidate


def get_firebase_app():
    """
    Initialize and return the singleton Firebase Admin App.

    Supports:
    1. FIREBASE_SERVICE_ACCOUNT_PATH pointing to a service account JSON file.
    2. FIREBASE_SERVICE_ACCOUNT_JSON containing raw JSON credentials.
    3. Application Default Credentials (ADC) when FIREBASE_PROJECT_ID is set.
    """
    if firebase_admin._apps:
        return firebase_admin.get_app()

    service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()
    service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    project_id = os.getenv("FIREBASE_PROJECT_ID", "").strip() or None

    options = {"projectId": project_id} if project_id else None

    if service_account_path:
        resolved = _resolve_service_account_path(service_account_path)
        if not resolved.exists() or not resolved.is_file():
            raise FileNotFoundError(
                f"Firebase service account file not found: {resolved}"
            )
        cred = credentials.Certificate(str(resolved))
        return firebase_admin.initialize_app(cred, options=options)

    if service_account_json:
        try:
            cert_dict = json.loads(service_account_json)
        except json.JSONDecodeError as error:
            raise ValueError(
                "FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON."
            ) from error
        cred = credentials.Certificate(cert_dict)
        return firebase_admin.initialize_app(cred, options=options)

    if project_id:
        cred = credentials.ApplicationDefault()
        return firebase_admin.initialize_app(cred, options=options)

    raise ValueError(
        "Firebase Admin credentials are not configured. "
        "Set FIREBASE_SERVICE_ACCOUNT_PATH (recommended) or FIREBASE_PROJECT_ID in .env."
    )


def get_firestore_client():
    """Return an initialized Firestore client using the singleton Firebase App."""
    app = get_firebase_app()
    return firestore.client(app=app)
