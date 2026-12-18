import glob
import io
import os
import tempfile
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.ai_detector import DetectionOutput, ModelUnavailableError
from app.database import Base, get_db
from app.main import app

TEST_DB_URL = "sqlite:///./test_veriframe.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session", autouse=True)
def cleanup_test_db():
    yield
    engine.dispose()
    if os.path.exists("test_veriframe.db"):
        os.remove("test_veriframe.db")


client = TestClient(app)


def _register_and_login(email="alex@veriframe.ai", password="Password123!"):
    reg = client.post(
        "/api/auth/register",
        json={"full_name": "Alex Mercer", "email": email, "password": password},
    )
    assert reg.status_code == 201
    return reg.json()["access_token"]


def _make_sample_png_bytes() -> bytes:
    img = Image.new("RGB", (64, 64), color=(10, 120, 255))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_auth_register_login_and_me():
    token = _register_and_login()

    dup = client.post(
        "/api/auth/register",
        json={"full_name": "Alex Mercer", "email": "alex@veriframe.ai", "password": "Password123!"},
    )
    assert dup.status_code == 409

    bad_login = client.post(
        "/api/auth/login",
        json={"email": "alex@veriframe.ai", "password": "WrongPassword"},
    )
    assert bad_login.status_code == 401

    login = client.post(
        "/api/auth/login",
        json={"email": "alex@veriframe.ai", "password": "Password123!"},
    )
    assert login.status_code == 200
    assert login.json()["user"]["full_name"] == "Alex Mercer"

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "alex@veriframe.ai"


def test_detect_rejects_unsupported_extension():
    token = _register_and_login()
    res = client.post(
        "/api/detect",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("malware.exe", b"binarydata", "application/octet-stream")},
    )
    assert res.status_code == 400
    assert "Unsupported file format" in res.json()["detail"]


def test_detect_returns_503_when_model_unavailable_and_cleans_temp_files():
    token = _register_and_login()
    before_dirs = set(glob.glob(os.path.join(tempfile.gettempdir(), "veriframe_media_*")))

    with patch("app.main.detector.analyze_image", side_effect=ModelUnavailableError("Model offline")):
        res = client.post(
            "/api/detect",
            headers={"Authorization": f"Bearer {token}"},
            files={"file": ("sample.png", _make_sample_png_bytes(), "image/png")},
        )

    assert res.status_code == 503
    assert "Detection could not be completed" in res.json()["detail"]

    after_dirs = set(glob.glob(os.path.join(tempfile.gettempdir(), "veriframe_media_*")))
    assert after_dirs == before_dirs


def test_detect_success_auto_deletes_media_and_updates_history_and_stats():
    token = _register_and_login()
    before_dirs = set(glob.glob(os.path.join(tempfile.gettempdir(), "veriframe_media_*")))

    mock_output = DetectionOutput(
        result="REAL",
        confidence=96.4,
        ai_probability=3.6,
        face_analysis="Detected 1 face region(s). Facial skin texture appears consistent.",
        summary="VeriFrame AI evaluated the image with 96.4% confidence.",
    )

    with patch("app.main.detector.analyze_image", return_value=mock_output):
        res = client.post(
            "/api/detect",
            headers={"Authorization": f"Bearer {token}"},
            files={"file": ("portrait.png", _make_sample_png_bytes(), "image/png")},
        )

    assert res.status_code == 200
    body = res.json()
    assert body["result"] == "REAL"
    assert body["confidence"] == 96.4
    assert body["cleanup_verified"] is True

    # Confirm temporary upload directory was deleted
    after_dirs = set(glob.glob(os.path.join(tempfile.gettempdir(), "veriframe_media_*")))
    assert after_dirs == before_dirs

    # Confirm dashboard stats reflect the detection
    stats = client.get("/api/dashboard/stats", headers={"Authorization": f"Bearer {token}"})
    assert stats.status_code == 200
    assert stats.json()["total_images"] == 1
    assert stats.json()["safe_content"] == 1
    assert len(stats.json()["recent_activity"]) == 1

    # Confirm history list and delete
    hist = client.get("/api/history", headers={"Authorization": f"Bearer {token}"})
    assert hist.status_code == 200
    assert len(hist.json()) == 1
    rec_id = hist.json()[0]["id"]

    del_res = client.delete(f"/api/history/{rec_id}", headers={"Authorization": f"Bearer {token}"})
    assert del_res.status_code == 204

    hist_after = client.get("/api/history", headers={"Authorization": f"Bearer {token}"})
    assert hist_after.json() == []
