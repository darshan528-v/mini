import React from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = "md", showText = true }) => {
  const iconDims =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10";
  const textDims =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className={`relative flex items-center justify-center ${iconDims}`}>
        <div className="absolute inset-0 rounded-xl bg-[#00D9FF]/25 blur-md" />
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full drop-shadow-[0_0_12px_rgba(0,217,255,0.65)]"
        >
          <defs>
            <linearGradient id="vfShieldGrad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D9FF" />
              <stop offset="55%" stopColor="#087BFF" />
              <stop offset="100%" stopColor="#8B2CFF" />
            </linearGradient>
            <linearGradient id="vfShieldFill" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#087BFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8B2CFF" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path
            d="M24 4L8 10.8V22.5C8 32.8 14.9 41.9 24 44.5C33.1 41.9 40 32.8 40 22.5V10.8L24 4Z"
            fill="url(#vfShieldFill)"
            stroke="url(#vfShieldGrad)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 24.5L22 29L31.5 19"
            stroke="#00D9FF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <span className={`font-display font-bold tracking-tight text-white ${textDims}`}>
          VeriFrame{" "}
          <span className="bg-gradient-to-r from-[#00D9FF] to-[#8B2CFF] bg-clip-text text-transparent">
            AI
          </span>
        </span>
      )}
    </div>
  );
};
