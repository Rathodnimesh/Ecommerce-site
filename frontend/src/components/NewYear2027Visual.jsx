import { Sparkles } from "lucide-react";

const VARIANT_COPY = {
  login: {
    pill: "HAPPY NEW YEAR 2027",
    caption: "Live 2027 Celebration • Buyer Sign In",
  },
  register: {
    pill: "NEW YEAR 2027 EDITION",
    caption: "Create Your Permanent 2027 Account",
  },
  admin: {
    pill: "ADMIN PORTAL 2027",
    caption: "Live 2027 Analytics & User Insights",
  },
  welcome: {
    pill: "HAPPY NEW YEAR 2027",
    caption: "Celebrate 2027 Shopping with Live Offers",
  },
};

/**
 * Animated GIF-style SVG + CSS 2027 Fireworks Celebration card.
 * Works offline & in both Dark/Light modes without external GIF link failures.
 */
export default function NewYear2027Visual({ variant = "login" }) {
  const copy = VARIANT_COPY[variant] || VARIANT_COPY.login;

  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-r from-slate-950 via-indigo-950 to-violet-950 p-3.5 text-white shadow-lg shadow-indigo-950/25">
      {/* Animated SVG Fireworks Layer (GIF-like continuous motion) */}
      <svg
        viewBox="0 0 360 110"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <radialGradient id="burstGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="1" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="burstPink" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="1" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="burstCyan" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Left Firework Burst */}
        <g transform="translate(46 42)">
          <circle r="4" fill="url(#burstGold)">
            <animate attributeName="r" values="2;26;2" dur="2.1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.95;0.1;0.95" dur="2.1s" repeatCount="indefinite" />
          </circle>
          <g stroke="#fde047" strokeWidth="1.6" strokeLinecap="round">
            <line x1="0" y1="-6" x2="0" y2="-22">
              <animate attributeName="y2" values="-8;-24;-8" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="0" y1="6" x2="0" y2="22">
              <animate attributeName="y2" values="8;24;8" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="-6" y1="0" x2="-22" y2="0">
              <animate attributeName="x2" values="-8;-24;-8" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="6" y1="0" x2="22" y2="0">
              <animate attributeName="x2" values="8;24;8" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="-5" y1="-5" x2="-16" y2="-16">
              <animate attributeName="opacity" values="0.9;0;0.9" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="5" y1="-5" x2="16" y2="-16">
              <animate attributeName="opacity" values="0.9;0;0.9" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="-5" y1="5" x2="-16" y2="16">
              <animate attributeName="opacity" values="0.9;0;0.9" dur="2.1s" repeatCount="indefinite" />
            </line>
            <line x1="5" y1="5" x2="16" y2="16">
              <animate attributeName="opacity" values="0.9;0;0.9" dur="2.1s" repeatCount="indefinite" />
            </line>
          </g>
        </g>

        {/* Right Firework Burst */}
        <g transform="translate(314 38)">
          <circle r="4" fill="url(#burstPink)">
            <animate attributeName="r" values="2;28;2" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0.1;0.9" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
          </circle>
          <g stroke="#f472b6" strokeWidth="1.6" strokeLinecap="round">
            <line x1="0" y1="-6" x2="0" y2="-22">
              <animate attributeName="y2" values="-8;-25;-8" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
            </line>
            <line x1="0" y1="6" x2="0" y2="22">
              <animate attributeName="y2" values="8;25;8" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
            </line>
            <line x1="-6" y1="0" x2="-22" y2="0">
              <animate attributeName="x2" values="-8;-25;-8" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
            </line>
            <line x1="6" y1="0" x2="22" y2="0">
              <animate attributeName="x2" values="8;25;8" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0;1" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
            </line>
          </g>
        </g>

        {/* Center-Top Sky Sparkle */}
        <g transform="translate(180 20)">
          <circle r="3" fill="url(#burstCyan)">
            <animate attributeName="r" values="2;18;2" dur="1.8s" begin="0.9s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0.05;0.8" dur="1.8s" begin="0.9s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Twinkling Stars */}
        <circle cx="95" cy="22" r="1.8" fill="#fef08a">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="262" cy="84" r="2" fill="#38bdf8">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="118" cy="88" r="1.6" fill="#f472b6">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.9s" repeatCount="indefinite" />
        </circle>
        <circle cx="242" cy="18" r="1.5" fill="#34d399">
          <animate attributeName="opacity" values="0.9;0.15;0.9" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </svg>

      {/* Foreground Animated 2027 Typography */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-200 backdrop-blur-sm">
          <Sparkles className="h-3 w-3 animate-spin text-amber-300" style={{ animationDuration: "5s" }} />
          {copy.pill}
        </span>

        <div className="animate-float-2027 mt-1.5 flex items-center justify-center gap-2">
          {["2", "0", "2", "7"].map((digit, index) => (
            <span
              key={`${digit}-${index}`}
              className="inline-flex h-10 w-9 items-center justify-center rounded-xl border border-amber-300/45 bg-white/10 shadow-inner shadow-amber-400/20 backdrop-blur-sm"
            >
              <span
                className="animate-shimmer-2027 bg-gradient-to-br from-amber-200 via-yellow-300 to-pink-400 bg-clip-text text-2xl font-black tracking-tight text-transparent"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {digit}
              </span>
            </span>
          ))}
        </div>

        <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-indigo-100/90">
          {copy.caption}
        </p>
      </div>
    </div>
  );
}
