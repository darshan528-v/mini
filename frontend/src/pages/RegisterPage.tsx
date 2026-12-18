import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ShieldCheck,
  FileBarChart2,
  ScanFace,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#050B25] bg-grid-pattern px-4 py-10 text-white">
      <div className="pointer-events-none fixed -top-32 left-1/4 h-96 w-96 rounded-full bg-[#087BFF]/20 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#8B2CFF]/20 blur-[140px]" />

      <div className="relative w-full max-w-5xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="glass-card grid overflow-hidden rounded-3xl lg:grid-cols-12">
          {/* Left Promotional Section */}
          <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#0B1740] via-[#081234] to-[#050B25] p-8 sm:p-10 lg:col-span-5 border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              <Logo size="md" />
              <h1 className="mt-8 font-display text-3xl font-bold leading-tight text-white">
                Join{" "}
                <span className="bg-gradient-to-r from-[#00D9FF] to-[#8B2CFF] bg-clip-text text-transparent">
                  VeriFrame AI
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Create your secure account to verify images and videos with our Vision Transformer
                deepfake detection engine.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#087BFF]/20 text-[#00D9FF]">
                    <ScanFace className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Detect Images &amp; Videos</p>
                    <p className="text-xs text-slate-400">JPG, PNG, MP4 &amp; MOV deepfake scanning</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00D9FF]/15 text-[#00D9FF]">
                    <FileBarChart2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Get Detailed Reports</p>
                    <p className="text-xs text-slate-400">Confidence scores &amp; facial analysis</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B2CFF]/20 text-[#00D9FF]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Stay Ahead of Deepfakes</p>
                    <p className="text-xs text-slate-400">Zero-storage automatic media deletion</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Glowing Shield Illustration */}
            <div className="mt-10 flex items-center justify-center">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#00D9FF]/30 bg-[#087BFF]/10 shadow-[0_0_50px_rgba(0,217,255,0.28)]">
                <div className="absolute inset-2 rounded-full border border-[#8B2CFF]/40 animate-pulse" />
                <ShieldCheck className="h-14 w-14 text-[#00D9FF] drop-shadow-[0_0_16px_rgba(0,217,255,0.75)]" />
              </div>
            </div>
          </div>

          {/* Right Form Section */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-white">Create Your Account</h2>
            <p className="mt-1 text-sm text-slate-400">
              Start detecting synthetic media in under a minute
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full rounded-xl border border-white/15 bg-[#050B25]/80 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00D9FF] focus:ring-2 focus:ring-[#00D9FF]/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#050B25]/80 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00D9FF] focus:ring-2 focus:ring-[#00D9FF]/20"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full rounded-xl border border-white/15 bg-[#050B25]/80 py-3 pr-10 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00D9FF] focus:ring-2 focus:ring-[#00D9FF]/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-[#00D9FF] cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-white/15 bg-[#050B25]/80 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00D9FF] focus:ring-2 focus:ring-[#00D9FF]/20"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="neon-btn mt-2 w-full rounded-xl py-3.5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Creating Account..." : "Register"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[#00D9FF] hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
