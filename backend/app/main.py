import os
import shutil
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .ai_detector import ModelUnavailableError, detector
from .auth import create_access_token, get_current_user, hash_password, verify_password
from .config import get_settings
from .database import Base, engine, get_db
from .models import DetectionRecord, User
from .schemas import (
    AuthTokenResponse,
    DashboardStatsResponse,
    DetectionResponse,
    HistoryRecordResponse,
    ModelStatusResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)

ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png"}
ALLOWED_VIDEO_EXTS = {".mp4", ".mov"}
ALLOWED_EXTS = ALLOWED_IMAGE_EXTS | ALLOWED_VIDEO_EXTS


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


settings = get_settings()
app = FastAPI(
    title="VeriFrame AI API",
    description="Deepfake Image and Video Detection System API with automatic temporary media cleanup.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "VeriFrame AI"}


@app.get("/api/model/status", response_model=ModelStatusResponse)
def model_status():
    return detector.get_status()


@app.post("/api/auth/register", response_model=AuthTokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@app.post("/api/auth/login", response_model=AuthTokenResponse)
def login_user(payload: UserLoginRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    token = create_access_token(user.id, user.email)
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@app.get("/api/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@app.get("/api/dashboard/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    records = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.user_id == current_user.id)
        .order_by(DetectionRecord.created_at.desc())
        .all()
    )

    total_images = sum(1 for r in records if r.media_type == "image")
    total_videos = sum(1 for r in records if r.media_type == "video")
    safe_content = sum(1 for r in records if r.result == "REAL")
    fake_detected = sum(1 for r in records if r.result != "REAL")

    return DashboardStatsResponse(
        total_images=total_images,
        total_videos=total_videos,
        safe_content=safe_content,
        fake_detected=fake_detected,
        recent_activity=[HistoryRecordResponse.model_validate(r) for r in records[:6]],
    )


@app.post("/api/detect", response_model=DetectionResponse)
async def detect_media(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Analyze an uploaded image or video for deepfake manipulation.
    All uploaded media, extracted video frames, and temporary files are
    automatically deleted immediately after analysis completes or fails.
    """
    original_name = Path(file.filename or "upload").name
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_EXTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Allowed formats: JPG, JPEG, PNG, MP4, MOV.",
        )

    media_type = "image" if ext in ALLOWED_IMAGE_EXTS else "video"
    max_bytes = get_settings().max_upload_bytes

    temp_dir = tempfile.mkdtemp(prefix="veriframe_media_")
    temp_file_path = os.path.join(temp_dir, f"upload{ext}")
    frames_dir = os.path.join(temp_dir, "frames")

    try:
        total_read = 0
        with open(temp_file_path, "wb") as out_file:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_read += len(chunk)
                if total_read > max_bytes:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"File exceeds the maximum allowed size of {get_settings().max_upload_mb} MB.",
                    )
                out_file.write(chunk)

        if total_read == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )

        if media_type == "image":
            output = detector.analyze_image(temp_file_path)
        else:
            output = detector.analyze_video(temp_file_path, frames_dir=frames_dir)

        record = DetectionRecord(
            user_id=current_user.id,
            file_name=original_name,
            media_type=media_type,
            result=output.result,
            confidence=output.confidence,
            ai_probability=output.ai_probability,
            face_analysis=output.face_analysis,
            summary=output.summary,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return DetectionResponse(
            id=record.id,
            file_name=record.file_name,
            media_type=record.media_type,
            result=record.result,
            confidence=record.confidence,
            ai_probability=record.ai_probability,
            face_analysis=record.face_analysis,
            summary=record.summary,
            created_at=record.created_at,
            cleanup_verified=True,
        )

    except ModelUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Detection could not be completed: {exc}",
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )
    finally:
        await file.close()
        shutil.rmtree(temp_dir, ignore_errors=True)


@app.get("/api/history", response_model=list[HistoryRecordResponse])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    records = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.user_id == current_user.id)
        .order_by(DetectionRecord.created_at.desc())
        .all()
    )
    return records


@app.delete("/api/history/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.id == record_id, DetectionRecord.user_id == current_user.id)
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Detection record not found.",
        )
    db.delete(record)
    db.commit()
    return None
