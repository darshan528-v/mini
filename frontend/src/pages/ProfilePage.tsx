import React, { useEffect, useState } from "react";
import { UserCircle, Mail, Calendar, ShieldCheck, Cpu } from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { api, ModelStatus } from "../lib/api";

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);

  useEffect(() => {
    api
      .getModelStatus()
      .then(setModelStatus)
      .catch(() => setModelStatus(null));
  }, []);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Profile</h1>
          <p className="mt-1 text-sm text-slate-400">Account details &amp; AI engine status</p>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#00D9FF]/40 bg-[#087BFF]/15 text-[#00D9FF]">
              <UserCircle className="h-12 w-12" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">{user?.full_name}</h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-300">
                <Mail className="h-4 w-4 text-[#00D9FF]" />
                {user?.email}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#00D9FF]">
              <Cpu className="h-5 w-5" />
              AI Detection Engine
            </div>
            <p className="mt-3 text-sm text-slate-300">
              Model:{" "}
              <span className="font-mono text-xs text-white">
                {modelStatus?.model_id || "dima806/deepfake_vs_real_image_detection"}
              </span>
            </p>
            <p className="mt-1.5 text-sm text-slate-300">
              Status:{" "}
              <span className={modelStatus?.available ? "text-emerald-400" : "text-amber-300"}>
                {modelStatus === null
                  ? "Checking..."
                  : modelStatus.available
                    ? `Online (${modelStatus.device.toUpperCase()})`
                    : "Unavailable"}
              </span>
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              Automatic Media Deletion
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              VeriFrame AI never permanently stores your uploaded images, videos, or extracted
              keyframes. All temporary files are purged immediately after each scan.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
