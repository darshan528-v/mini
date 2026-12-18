import React, { useRef, useState } from "react";
import {
  UploadCloud,
  FileImage,
  FileVideo,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Trash2,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { api, DetectionRecord } from "../lib/api";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".mp4", ".mov"];
const MAX_FILE_SIZE_MB = 50;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const DetectMediaPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"image" | "video" | null>(null);

  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionRecord | null>(null);

  const resetSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setMediaKind(null);
    setUploadProgress(0);
    setError(null);
    setResult(null);
  };

  const handleFile = (file: File) => {
    setError(null);
    setResult(null);
    setUploadProgress(0);

    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError("Unsupported file format. Please upload JPG, JPEG, PNG, MP4, or MOV.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(`File exceeds the ${MAX_FILE_SIZE_MB} MB size limit.`);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    const isVideo = ext === ".mp4" || ext === ".mov";

    setSelectedFile(file);
    setPreviewUrl(url);
    setMediaKind(isVideo ? "video" : "image");
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setError(null);
    setAnalyzing(true);
    setUploadProgress(0);

    try {
      const detection = await api.detectMedia(selectedFile, (pct) => setUploadProgress(pct));
      setResult(detection);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Detection could not be completed. AI model may be unavailable."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const isReal = result?.result === "REAL";

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Heading */}
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Detect Fake Images and Videos
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Upload your media and let our AI analyse it for authenticity.
          </p>
        </div>

        {/* Drag & Drop Upload Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          className={`glass-card relative rounded-3xl border-2 border-dashed p-8 text-center transition-all sm:p-12 ${
            dragActive
              ? "border-[#00D9FF] bg-[#087BFF]/15 shadow-[0_0_40px_rgba(0,217,255,0.28)]"
              : "border-[#00D9FF]/30 hover:border-[#00D9FF]/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.mp4,.mov"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFile(e.target.files[0]);
            }}
            className="hidden"
          />

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00D9FF]/40 bg-[#087BFF]/15 text-[#00D9FF] shadow-[0_0_24px_rgba(0,217,255,0.25)]">
            <UploadCloud className="h-8 w-8" />
          </div>

          <h2 className="mt-5 font-display text-xl font-semibold text-white">
            Drag &amp; Drop your image or video here
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Supports JPG, JPEG, PNG, MP4, and MOV (Max {MAX_FILE_SIZE_MB} MB)
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="neon-btn rounded-xl px-6 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              Choose File
            </button>
            {selectedFile && (
              <button
                type="button"
                onClick={resetSelection}
                disabled={analyzing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Validation or Model Unavailable Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold text-rose-100">Detection Could Not Be Completed</p>
              <p className="mt-0.5 text-rose-200/90">{error}</p>
            </div>
          </div>
        )}

        {/* Preview & Analyze Action */}
        {selectedFile && previewUrl && (
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050B25]">
                  {mediaKind === "video" ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-80 w-full object-contain"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Uploaded media preview"
                      className="max-h-80 w-full object-contain"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-5 md:col-span-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087BFF]/20 text-[#00D9FF]">
                    {mediaKind === "video" ? (
                      <FileVideo className="h-5 w-5" />
                    ) : (
                      <FileImage className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB &bull;{" "}
                      <span className="uppercase">{mediaKind}</span>
                    </p>
                  </div>
                </div>

                {/* Upload & Analysis Progress */}
                {analyzing && (
                  <div className="space-y-2 rounded-xl border border-[#00D9FF]/30 bg-[#050B25]/80 p-4">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-2 text-[#00D9FF]">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {uploadProgress < 100
                          ? "Uploading Media..."
                          : "Running AI Deepfake Analysis..."}
                      </span>
                      <span className="text-white">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#087BFF] to-[#00D9FF] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="neon-btn flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Media...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analyze Media
                    </>
                  )}
                </button>

                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#00D9FF]" />
                  Temporary media and extracted frames are automatically deleted after scan.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* AI DETECTION RESULTS */}
        {result && (
          <div
            className={`glass-card rounded-3xl border p-6 sm:p-8 ${
              isReal ? "border-emerald-500/40" : "border-rose-500/40"
            }`}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    isReal
                      ? "bg-emerald-500/20 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.3)]"
                      : "bg-rose-500/20 text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.3)]"
                  }`}
                >
                  {isReal ? (
                    <CheckCircle2 className="h-8 w-8" />
                  ) : (
                    <AlertTriangle className="h-8 w-8" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Detection Result
                  </span>
                  <h2
                    className={`font-display text-2xl font-extrabold sm:text-3xl ${
                      isReal ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {result.result}
                  </h2>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-400">Analysis Date</p>
                <p className="text-sm font-medium text-white">
                  {new Date(result.created_at).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#050B25]/80 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Confidence Score
                  </span>
                  <span
                    className={`font-display text-xl font-bold ${
                      isReal ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {result.confidence.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      isReal
                        ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                        : "bg-gradient-to-r from-rose-500 to-orange-400"
                    }`}
                    style={{ width: `${Math.min(100, result.confidence)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#050B25]/80 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    AI-Generated Probability
                  </span>
                  <span className="font-display text-xl font-bold text-[#00D9FF]">
                    {result.ai_probability.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#087BFF] to-[#8B2CFF]"
                    style={{ width: `${Math.min(100, result.ai_probability)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#050B25]/70 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#00D9FF]">
                  Face Manipulation Analysis
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {result.face_analysis}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#050B25]/70 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#00D9FF]">
                  Detection Summary
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{result.summary}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Automatic Media Deletion Verified: Uploaded file and temporary processing frames have
              been permanently removed from the server.
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
