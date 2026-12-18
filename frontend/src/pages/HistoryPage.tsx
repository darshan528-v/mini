import React, { useEffect, useState } from "react";
import { Trash2, Eye, X, ShieldCheck, AlertTriangle, CheckCircle2, History } from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { api, DetectionRecord } from "../lib/api";

export const HistoryPage: React.FC = () => {
  const [records, setRecords] = useState<DetectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<DetectionRecord | null>(null);

  const loadHistory = () => {
    setLoading(true);
    api
      .getHistory()
      .then((data) => setRecords(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load history."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id: number) => {
    try {
      await api.deleteHistory(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (selectedRecord?.id === id) setSelectedRecord(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">My History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Metadata-only detection logs. Uploaded images and videos are never stored.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <div className="glass-card rounded-2xl p-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading history...</div>
          ) : records.length === 0 ? (
            <div className="py-12 text-center">
              <History className="mx-auto h-10 w-10 text-slate-500" />
              <p className="mt-3 text-sm font-medium text-slate-300">No detection records found</p>
              <p className="mt-1 text-xs text-slate-400">
                Your future image and video analysis reports will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">File Name</th>
                    <th className="pb-3 pr-4">Media Type</th>
                    <th className="pb-3 pr-4">Result</th>
                    <th className="pb-3 pr-4">Confidence</th>
                    <th className="pb-3 pr-4">Date &amp; Time</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {records.map((rec) => {
                    const isReal = rec.result === "REAL";
                    return (
                      <tr key={rec.id} className="hover:bg-white/[0.03]">
                        <td className="py-3.5 pr-4 font-medium text-white max-w-[220px] truncate">
                          {rec.file_name}
                        </td>
                        <td className="py-3.5 pr-4 capitalize text-slate-300">{rec.media_type}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isReal
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                            }`}
                          >
                            {rec.result}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-slate-200">{rec.confidence.toFixed(1)}%</td>
                        <td className="py-3.5 pr-4 text-xs text-slate-400">
                          {new Date(rec.created_at).toLocaleString()}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedRecord(rec)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#00D9FF]/30 bg-[#087BFF]/15 px-3 py-1.5 text-xs font-semibold text-[#00D9FF] hover:bg-[#087BFF]/25 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Report
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(rec.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              aria-label="Delete record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Report Detail Modal */}
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="glass-card relative w-full max-w-xl rounded-3xl p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="absolute top-5 right-5 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                {selectedRecord.result === "REAL" ? (
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-8 w-8 text-rose-400" />
                )}
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Forensic Report</p>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {selectedRecord.result}
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-slate-400">File Name</span>
                  <span className="font-medium text-white">{selectedRecord.file_name}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-slate-400">Confidence Score</span>
                  <span className="font-semibold text-[#00D9FF]">
                    {selectedRecord.confidence.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-slate-400">AI-Generated Probability</span>
                  <span className="font-semibold text-white">
                    {selectedRecord.ai_probability.toFixed(2)}%
                  </span>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#050B25]/70 p-3.5">
                  <p className="text-xs font-semibold uppercase text-[#00D9FF]">
                    Face Manipulation Analysis
                  </p>
                  <p className="mt-1 text-slate-300">{selectedRecord.face_analysis}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#050B25]/70 p-3.5">
                  <p className="text-xs font-semibold uppercase text-[#00D9FF]">Summary</p>
                  <p className="mt-1 text-slate-300">{selectedRecord.summary}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-300 pt-1">
                  <ShieldCheck className="h-4 w-4" />
                  Media file was automatically deleted after analysis.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
