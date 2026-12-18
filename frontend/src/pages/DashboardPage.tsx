import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Image as ImageIcon,
  Video,
  ShieldCheck,
  AlertTriangle,
  ScanSearch,
  ArrowRight,
  Clock,
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { api, DashboardStats } from "../lib/api";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getDashboardStats()
      .then((data) => setStats(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard stats."))
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: "Total Images",
      value: stats?.total_images ?? 0,
      icon: ImageIcon,
      color: "text-[#00D9FF]",
      bg: "bg-[#00D9FF]/15",
      border: "border-[#00D9FF]/30",
    },
    {
      label: "Total Videos",
      value: stats?.total_videos ?? 0,
      icon: Video,
      color: "text-[#8B2CFF]",
      bg: "bg-[#8B2CFF]/15",
      border: "border-[#8B2CFF]/30",
    },
    {
      label: "Safe Content",
      value: stats?.safe_content ?? 0,
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/15",
      border: "border-emerald-500/30",
    },
    {
      label: "Fake Detected",
      value: stats?.fake_detected ?? 0,
      icon: AlertTriangle,
      color: "text-rose-400",
      bg: "bg-rose-500/15",
      border: "border-rose-500/30",
    },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Welcome, {user?.full_name || "User"}!
            </h1>
            <p className="mt-1 text-sm text-slate-400">Your AI Detection Dashboard</p>
          </div>
          <Link
            to="/detect"
            className="neon-btn inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
          >
            <ScanSearch className="h-4 w-4" />
            New Detection
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Four Statistics Cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`glass-card glass-card-hover rounded-2xl border ${card.border} p-5`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </span>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.bg}`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
                <p className="mt-4 font-display text-3xl font-bold text-white">
                  {loading ? "—" : card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Recent Activity + Right Promotional Card */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Recent Activity */}
          <div className="glass-card rounded-2xl p-6 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">Recent Activity</h2>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9FF] hover:underline"
              >
                View All History
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">Loading activity...</div>
            ) : !stats || stats.recent_activity.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-[#050B25]/60 p-10 text-center">
                <Clock className="mx-auto h-10 w-10 text-slate-500" />
                <p className="mt-3 text-sm font-medium text-slate-300">No detections yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Upload an image or video in Detect Media to run your first AI scan.
                </p>
                <Link
                  to="/detect"
                  className="neon-btn mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Start Detection
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                      <th className="pb-3 pr-4">Uploaded Media</th>
                      <th className="pb-3 pr-4">Type</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Result</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stats.recent_activity.map((item) => {
                      const isReal = item.result === "REAL";
                      return (
                        <tr key={item.id} className="hover:bg-white/[0.03]">
                          <td className="py-3.5 pr-4 font-medium text-white max-w-[180px] truncate">
                            {item.file_name}
                          </td>
                          <td className="py-3.5 pr-4 capitalize text-slate-300">
                            {item.media_type}
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-slate-400">
                            {new Date(item.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-slate-300">
                            {item.confidence.toFixed(1)}% conf.
                          </td>
                          <td className="py-3.5 text-right">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isReal
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                  : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                              }`}
                            >
                              {isReal ? "Real" : "Fake"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right-side Promotional Card */}
          <div className="glass-card relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#00D9FF]/30 bg-gradient-to-br from-[#0B1740] via-[#071135] to-[#050B25] p-7 lg:col-span-4">
            <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#00D9FF]/20 blur-[60px]" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-[#8B2CFF]/20 blur-[60px]" />

            <div className="relative">
              <div className="mx-auto mt-2 flex h-24 w-24 items-center justify-center rounded-full border border-[#00D9FF]/40 bg-[#087BFF]/15 shadow-[0_0_45px_rgba(0,217,255,0.35)]">
                <ShieldCheck className="h-12 w-12 text-[#00D9FF] drop-shadow-[0_0_12px_rgba(0,217,255,0.8)]" />
              </div>

              <h3 className="mt-6 text-center font-display text-2xl font-bold leading-snug text-white">
                Stay Alert
                <br />
                <span className="bg-gradient-to-r from-[#00D9FF] to-[#8B2CFF] bg-clip-text text-transparent">
                  Stay Authentic
                </span>
              </h3>

              <p className="mt-3 text-center text-sm leading-relaxed text-slate-300">
                Every scan runs through our real neural deepfake detector and automatically wipes
                your uploaded media after analysis.
              </p>
            </div>

            <Link
              to="/detect"
              className="neon-btn-purple relative mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white"
            >
              Scan Media Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
