import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Image as ImageIcon,
  Video,
  Cpu,
  Trash2,
  ScanFace,
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  CheckCircle2,
  UploadCloud,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleStartDetection = () => {
    navigate(user ? "/detect" : "/login");
  };

  const features = [
    {
      icon: ScanFace,
      title: "Facial Manipulation Analysis",
      desc: "Detects subtle blending artifacts, unnatural skin textures, and facial landmark inconsistencies in portraits and videos.",
      accent: "from-[#087BFF] to-[#00D9FF]",
    },
    {
      icon: Video,
      title: "Multi-Frame Video Forensics",
      desc: "Extracts keyframes across video timelines to identify temporal deepfake anomalies and frame-level synthesis.",
      accent: "from-[#00D9FF] to-[#8B2CFF]",
    },
    {
      icon: Cpu,
      title: "Real Vision Transformer AI",
      desc: "Powered by a live neural deepfake classifier—never simulated or random—with transparent confidence scoring.",
      accent: "from-[#8B2CFF] to-[#087BFF]",
    },
    {
      icon: Trash2,
      title: "Auto-Delete Privacy Guarantee",
      desc: "All uploaded images, videos, and extracted frames are automatically purged from temporary storage right after analysis.",
      accent: "from-[#087BFF] to-[#00D9FF]",
    },
  ];

  const steps = [
    {
      num: "01",
      icon: UploadCloud,
      title: "Upload Media",
      desc: "Drag and drop any JPG, JPEG, PNG image or MP4, MOV video into our encrypted upload zone.",
    },
    {
      num: "02",
      icon: Cpu,
      title: "Neural AI Inspection",
      desc: "Our Vision Transformer & face-detection pipeline inspects facial regions and frame sequences for synthetic artifacts.",
    },
    {
      num: "03",
      icon: CheckCircle2,
      title: "Instant Verdict & Cleanup",
      desc: "Receive a detailed REAL or POTENTIALLY FAKE report with confidence scores while your media is auto-deleted.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050B25] bg-grid-pattern text-white overflow-x-hidden">
      {/* Ambient Neon Orbs */}
      <div className="pointer-events-none fixed -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#087BFF]/20 blur-[140px]" />
      <div className="pointer-events-none fixed top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-[#8B2CFF]/20 blur-[140px]" />

      <Navbar />

      {/* HERO SECTION */}
      <section id="home" className="relative mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left Content */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/30 bg-[#0B1740]/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#00D9FF] shadow-[0_0_20px_rgba(0,217,255,0.18)]">
              <Sparkles className="h-3.5 w-3.5" />
              NEXT-GEN DEEPFAKE FORENSICS PLATFORM
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                VeriFrame{" "}
                <span className="bg-gradient-to-r from-[#087BFF] via-[#00D9FF] to-[#8B2CFF] bg-clip-text text-transparent">
                  AI
                </span>
              </h1>
              <p className="font-display text-2xl font-semibold text-[#00D9FF] sm:text-3xl">
                Detect Fake. Trust Real.
              </p>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              An intelligent AI-powered platform to detect AI-generated and manipulated images
              and videos with ease.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleStartDetection}
                className="neon-btn inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-semibold text-white cursor-pointer"
              >
                Start Detection
                <ArrowRight className="h-5 w-5" />
              </button>
              <a
                href="#about"
                className="inline-flex items-center gap-2 rounded-xl border border-[#00D9FF]/35 bg-[#0B1740]/70 px-7 py-3.5 text-base font-semibold text-white transition hover:border-[#00D9FF] hover:bg-[#0B1740]"
              >
                Learn More
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 sm:max-w-md">
              <div className="glass-card rounded-xl p-3.5 text-center">
                <p className="font-display text-xl font-bold text-[#00D9FF]">ViT AI</p>
                <p className="text-xs text-slate-400">Neural Classifier</p>
              </div>
              <div className="glass-card rounded-xl p-3.5 text-center">
                <p className="font-display text-xl font-bold text-white">Image & Video</p>
                <p className="text-xs text-slate-400">Multi-Modal Scan</p>
              </div>
              <div className="glass-card rounded-xl p-3.5 text-center">
                <p className="font-display text-xl font-bold text-[#8B2CFF]">0-Byte</p>
                <p className="text-xs text-slate-400">Media Retention</p>
              </div>
            </div>
          </div>

          {/* Right AI Visual */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative rounded-3xl border border-[#00D9FF]/30 bg-[#0B1740]/60 p-3 shadow-[0_0_60px_rgba(8,123,255,0.28)] backdrop-blur-xl">
              {/* Face Scanning Image Container */}
              <div className="relative overflow-hidden rounded-2xl bg-[#050B25]">
                <img
                  src="/hero-ai-face.jpg"
                  alt="VeriFrame AI Half Human Half Digital Face Scanner"
                  className="h-[390px] w-full object-cover sm:h-[450px]"
                />

                {/* Animated Scanning Laser */}
                <div className="animate-scan-line pointer-events-none absolute inset-x-6 h-0.5 bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent shadow-[0_0_16px_#00D9FF]" />

                {/* Corner Face Scanning Brackets */}
                <div className="pointer-events-none absolute top-5 left-5 h-10 w-10 border-t-2 border-l-2 border-[#00D9FF] rounded-tl-lg" />
                <div className="pointer-events-none absolute top-5 right-5 h-10 w-10 border-t-2 border-r-2 border-[#00D9FF] rounded-tr-lg" />
                <div className="pointer-events-none absolute bottom-5 left-5 h-10 w-10 border-b-2 border-l-2 border-[#8B2CFF] rounded-bl-lg" />
                <div className="pointer-events-none absolute bottom-5 right-5 h-10 w-10 border-b-2 border-r-2 border-[#8B2CFF] rounded-br-lg" />

                {/* Floating Image Analysis Badge */}
                <div className="animate-float-slow glass-card absolute top-6 right-6 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#087BFF]/25 text-[#00D9FF]">
                    <ImageIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Image Analysis</p>
                    <p className="text-[11px] text-[#00D9FF]">Face Mesh Active</p>
                  </div>
                </div>

                {/* Floating Video Detection Badge */}
                <div className="animate-float-slow glass-card absolute bottom-6 left-6 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B2CFF]/30 text-[#00D9FF]">
                    <Video className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Video Detection</p>
                    <p className="text-[11px] text-[#00D9FF]">Keyframe Forensics</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#00D9FF]">
                About VeriFrame AI
              </span>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Built to Combat Synthetic Media &amp; Digital Manipulation
              </h2>
              <p className="text-slate-300 leading-relaxed">
                As generative AI tools advance, distinguishing authentic photography and video from
                hyper-realistic deepfakes has become critical. VeriFrame AI combines computer vision
                face-region extraction with a Vision Transformer deepfake classifier to evaluate media
                authenticity in seconds—without ever retaining your uploaded files.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#050B25]/80 p-5">
                <ShieldCheck className="h-8 w-8 text-[#00D9FF]" />
                <h3 className="mt-3 font-display text-lg font-semibold">Real AI Model</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Direct neural inference with transparent error reporting if offline.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#050B25]/80 p-5">
                <Lock className="h-8 w-8 text-[#8B2CFF]" />
                <h3 className="mt-3 font-display text-lg font-semibold">Auto Cleanup</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Temporary uploads and video frames are wiped immediately after scan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#00D9FF]">
            Core Capabilities
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Enterprise-Grade Deepfake Detection
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feat.accent} p-2.5 shadow-lg`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#00D9FF]">
            Workflow
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">How It Works</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="glass-card glass-card-hover relative rounded-2xl p-7">
                <span className="font-display text-4xl font-extrabold text-[#00D9FF]/20">
                  {step.num}
                </span>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087BFF]/20 text-[#00D9FF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">{step.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT / CTA SECTION */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-card relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#00D9FF]/15 blur-[90px]" />
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="space-y-3 max-w-xl">
              <h2 className="font-display text-3xl font-bold">
                Ready to Verify Your Media?
              </h2>
              <p className="text-slate-300">
                Create a free VeriFrame AI account to analyze images and videos, inspect detailed
                forensic reports, and track your verification history.
              </p>
              <div className="flex items-center gap-2 text-sm text-[#00D9FF]">
                <Mail className="h-4 w-4" />
                <span>support@veriframe.ai</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={handleStartDetection}
                className="neon-btn inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold text-white cursor-pointer"
              >
                Start Detection
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#050B25]/90 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo size="sm" />
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} VeriFrame AI &mdash; Deepfake Image &amp; Video Detection System.
          </p>
        </div>
      </footer>
    </div>
  );
};
