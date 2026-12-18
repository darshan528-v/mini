from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class DetectionResponse(BaseModel):
    id: int
    file_name: str
    media_type: str
    result: str
    confidence: float
    ai_probability: float
    face_analysis: str
    summary: str
    created_at: datetime
    cleanup_verified: bool = True

    model_config = {"from_attributes": True}


class HistoryRecordResponse(BaseModel):
    id: int
    file_name: str
    media_type: str
    result: str
    confidence: float
    ai_probability: float
    face_analysis: str
    summary: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStatsResponse(BaseModel):
    total_images: int
    total_videos: int
    safe_content: int
    fake_detected: int
    recent_activity: List[HistoryRecordResponse]


class ModelStatusResponse(BaseModel):
    available: bool
    model_id: str
    device: str
    detail: Optional[str] = None
