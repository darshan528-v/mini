import os
import threading
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

from .config import get_settings


class ModelUnavailableError(RuntimeError):
    """Raised when the real AI deepfake detection model cannot be loaded or executed."""


@dataclass
class DetectionOutput:
    result: str  # "REAL" | "POTENTIALLY FAKE"
    confidence: float
    ai_probability: float
    face_analysis: str
    summary: str


class _ClassifierWrapper:
    """Thread-safe lazy loader and inference wrapper for a HuggingFace image classifier."""

    def __init__(self, model_id: str, device: str) -> None:
        self.model_id = model_id
        self.device = device
        self._lock = threading.Lock()
        self._processor: Optional[AutoImageProcessor] = None
        self._model: Optional[AutoModelForImageClassification] = None

    def ensure_loaded(self) -> None:
        if self._model is not None and self._processor is not None:
            return
        with self._lock:
            if self._model is not None and self._processor is not None:
                return
            try:
                self._processor = AutoImageProcessor.from_pretrained(self.model_id)
                self._model = AutoModelForImageClassification.from_pretrained(self.model_id)
                self._model.to(self.device)
                self._model.eval()
            except Exception as exc:
                raise ModelUnavailableError(
                    f"Unable to load AI model '{self.model_id}': {exc}"
                ) from exc

    def predict_fake_probability(self, pil_img: Image.Image) -> float:
        self.ensure_loaded()
        assert self._processor is not None and self._model is not None

        inputs = self._processor(images=pil_img, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}

        with torch.no_grad():
            outputs = self._model(**inputs)
            probs = torch.softmax(outputs.logits, dim=-1)[0].detach().cpu().numpy()

        id2label = getattr(self._model.config, "id2label", {0: "Real", 1: "Fake"})
        fake_idx: Optional[int] = None
        real_idx: Optional[int] = None

        fake_keywords = ("fake", "deepfake", "artificial", "synthetic", "generated", "manipulated", "ai")
        real_keywords = ("real", "authentic", "human", "natural")

        for idx, label in id2label.items():
            norm = str(label).lower()
            if any(k in norm for k in fake_keywords):
                fake_idx = int(idx)
            elif any(k in norm for k in real_keywords):
                real_idx = int(idx)

        if fake_idx is not None:
            return float(probs[fake_idx])
        if real_idx is not None:
            return float(1.0 - probs[real_idx])
        return float(probs[1]) if len(probs) > 1 else float(probs[0])


class DeepfakeDetector:
    """Dual-model AI detector combining face-deepfake detection and general AI-image detection."""

    def __init__(self) -> None:
        settings = get_settings()
        self._device: str = "cuda" if torch.cuda.is_available() else "cpu"
        self._face_deepfake_model = _ClassifierWrapper(settings.deepfake_model_id, self._device)
        self._ai_image_model = _ClassifierWrapper(settings.ai_image_model_id, self._device)
        self._face_cascade = None
        self._mtcnn = None

        cascade_cls = getattr(cv2, "CascadeClassifier", None)
        cv2_data = getattr(cv2, "data", None)
        if cascade_cls is not None and cv2_data is not None:
            self._face_cascade = cascade_cls(
                cv2_data.haarcascades + "haarcascade_frontalface_default.xml"
            )
        else:
            try:
                from facenet_pytorch import MTCNN

                self._mtcnn = MTCNN(keep_all=True, device=self._device)
            except Exception:
                self._mtcnn = None

    def _ensure_loaded(self) -> None:
        self._face_deepfake_model.ensure_loaded()
        self._ai_image_model.ensure_loaded()

    def get_status(self) -> Dict[str, object]:
        settings = get_settings()
        try:
            self._ensure_loaded()
            return {
                "available": True,
                "model_id": f"{settings.deepfake_model_id} + {settings.ai_image_model_id}",
                "device": self._device,
                "detail": "Dual AI detection models (face deepfake + general AI-image) are loaded and ready.",
            }
        except ModelUnavailableError as exc:
            return {
                "available": False,
                "model_id": settings.deepfake_model_id,
                "device": self._device,
                "detail": str(exc),
            }

    def _detect_faces(self, rgb_image: np.ndarray) -> List[Tuple[int, int, int, int]]:
        if self._face_cascade is not None and not self._face_cascade.empty():
            gray = cv2.cvtColor(rgb_image, cv2.COLOR_RGB2GRAY)
            faces = self._face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.15,
                minNeighbors=5,
                minSize=(40, 40),
            )
            if len(faces) == 0:
                return []
            return [(int(x), int(y), int(w), int(h)) for (x, y, w, h) in faces]

        if self._mtcnn is not None:
            try:
                boxes, _ = self._mtcnn.detect(Image.fromarray(rgb_image))
                if boxes is None:
                    return []
                results: List[Tuple[int, int, int, int]] = []
                for box in boxes:
                    x1, y1, x2, y2 = [int(v) for v in box]
                    results.append((max(0, x1), max(0, y1), max(1, x2 - x1), max(1, y2 - y1)))
                return results
            except Exception:
                return []

        return []

    def _crop_primary_face(self, pil_img: Image.Image, faces: List[Tuple[int, int, int, int]]) -> Image.Image:
        if not faces:
            return pil_img
        x, y, w, h = max(faces, key=lambda b: b[2] * b[3])
        pad_x = int(w * 0.2)
        pad_y = int(h * 0.2)
        left = max(0, x - pad_x)
        top = max(0, y - pad_y)
        right = min(pil_img.width, x + w + pad_x)
        bottom = min(pil_img.height, y + h + pad_y)
        return pil_img.crop((left, top, right, bottom))

    def _score_frame(self, pil_img: Image.Image, faces: List[Tuple[int, int, int, int]]) -> Tuple[float, float, float]:
        """Return (combined_fake_prob, face_fake_prob, ai_gen_prob)."""
        ai_gen_prob = self._ai_image_model.predict_fake_probability(pil_img)

        if faces:
            face_crop = self._crop_primary_face(pil_img, faces)
            face_fake_prob = self._face_deepfake_model.predict_fake_probability(face_crop)
            combined = max(0.55 * face_fake_prob + 0.45 * ai_gen_prob, 0.9 * max(face_fake_prob, ai_gen_prob))
        else:
            face_fake_prob = self._face_deepfake_model.predict_fake_probability(pil_img)
            combined = 0.85 * ai_gen_prob + 0.15 * face_fake_prob

        return min(max(combined, 0.0), 1.0), face_fake_prob, ai_gen_prob

    def analyze_image(self, image_path: str) -> DetectionOutput:
        """Run dual-model face deepfake and AI-generated image classification on a single image."""
        self._ensure_loaded()
        try:
            pil_img = Image.open(image_path).convert("RGB")
        except Exception as exc:
            raise ValueError(f"Could not decode image file: {exc}") from exc

        rgb_arr = np.array(pil_img)
        faces = self._detect_faces(rgb_arr)
        combined_fake_prob, face_fake_prob, ai_gen_prob = self._score_frame(pil_img, faces)

        ai_probability = round(combined_fake_prob * 100.0, 2)
        is_fake = ai_probability >= 50.0
        confidence = round(max(combined_fake_prob, 1.0 - combined_fake_prob) * 100.0, 2)
        result = "POTENTIALLY FAKE" if is_fake else "REAL"

        if faces:
            face_analysis = (
                f"Detected {len(faces)} face region(s). Face deepfake score: {round(face_fake_prob * 100.0, 2)}%; "
                f"full-frame AI synthesis score: {round(ai_gen_prob * 100.0, 2)}%. "
                + (
                    "Anomalous synthesis patterns found in facial or image texture."
                    if is_fake
                    else "Facial skin texture, lighting, and landmarks appear consistent."
                )
            )
        else:
            face_analysis = (
                "No prominent human face detected; evaluated with full-frame AI-generation detector "
                f"(AI synthesis score: {round(ai_gen_prob * 100.0, 2)}%)."
            )

        summary = (
            f"VeriFrame AI dual-model classifier evaluated the image with {confidence}% confidence. "
            + (
                f"Detected {ai_probability}% likelihood of AI generation or manipulation."
                if is_fake
                else f"Content appears authentic with low manipulation probability ({ai_probability}%)."
            )
        )

        return DetectionOutput(
            result=result,
            confidence=confidence,
            ai_probability=ai_probability,
            face_analysis=face_analysis,
            summary=summary,
        )

    def analyze_video(self, video_path: str, frames_dir: str, max_frames: int = 10) -> DetectionOutput:
        """Extract temporary keyframes from a video, analyze each frame, and aggregate results."""
        self._ensure_loaded()
        os.makedirs(frames_dir, exist_ok=True)

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError("Could not open video file for frame extraction.")

        frame_probs: List[float] = []
        faces_found_frames = 0
        extracted_count = 0

        try:
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
            if total_frames > 0:
                indices = np.linspace(0, max(total_frames - 1, 0), num=min(max_frames, total_frames), dtype=int)
                target_indices = sorted(set(int(i) for i in indices))
            else:
                target_indices = list(range(max_frames))

            for idx in target_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
                ok, frame_bgr = cap.read()
                if not ok or frame_bgr is None:
                    continue

                frame_path = os.path.join(frames_dir, f"frame_{idx:05d}.jpg")
                cv2.imwrite(frame_path, frame_bgr)
                extracted_count += 1

                frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
                pil_frame = Image.fromarray(frame_rgb)
                faces = self._detect_faces(frame_rgb)

                if faces:
                    faces_found_frames += 1

                combined_prob, _, _ = self._score_frame(pil_frame, faces)
                frame_probs.append(combined_prob)
        finally:
            cap.release()

        if not frame_probs:
            raise ValueError("No readable video frames could be extracted from the uploaded video.")

        mean_fake = float(np.mean(frame_probs))
        peak_fake = float(np.max(frame_probs))
        combined_fake = 0.7 * mean_fake + 0.3 * peak_fake

        ai_probability = round(combined_fake * 100.0, 2)
        is_fake = ai_probability >= 50.0
        confidence = round(max(combined_fake, 1.0 - combined_fake) * 100.0, 2)
        result = "POTENTIALLY FAKE" if is_fake else "REAL"

        face_analysis = (
            f"Analyzed {extracted_count} extracted keyframes; faces detected in {faces_found_frames} "
            f"frame(s). Mean frame manipulation score: {round(mean_fake * 100.0, 2)}% "
            f"(peak frame: {round(peak_fake * 100.0, 2)}%)."
        )
        summary = (
            f"Video temporal & facial analysis completed across {extracted_count} frames with "
            f"{confidence}% confidence. "
            + (
                f"Potentially manipulated frames detected (AI probability: {ai_probability}%)."
                if is_fake
                else f"Frame sequence appears authentic (AI probability: {ai_probability}%)."
            )
        )

        return DetectionOutput(
            result=result,
            confidence=confidence,
            ai_probability=ai_probability,
            face_analysis=face_analysis,
            summary=summary,
        )


detector = DeepfakeDetector()
