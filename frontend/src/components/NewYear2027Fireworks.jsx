import { useEffect, useRef, useState } from "react";
import { PartyPopper, Sparkles } from "lucide-react";

const CELEBRATE_EVENT = "shopkart:celebrate2027";
const COLORS = [
  "#fbbf24", // gold
  "#f472b6", // pink
  "#818cf8", // indigo
  "#38bdf8", // sky
  "#34d399", // emerald
  "#c084fc", // violet
  "#fb7185", // rose
];

export function triggerCelebrate2027(detail = {}) {
  window.dispatchEvent(
    new CustomEvent(CELEBRATE_EVENT, {
      detail: {
        title: detail.title || "Happy New Year 2027!",
        subtitle: detail.subtitle || "Wishing you an amazing year ahead on ShopKart.",
        badge: detail.badge || "2027 LIVE",
      },
    })
  );
}

function createBurstParticles(x, y, count = 42) {
  const created = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 1.6 + Math.random() * 4.4;
    created.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.6 + Math.random() * 2.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 1,
      decay: 0.013 + Math.random() * 0.014,
      gravity: 0.045,
      isConfetti: Math.random() > 0.6,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
    });
  }
  return created;
}

function useFireworksLoop(canvasRef, { active, ambientIntervalMs }) {
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const launchAt = (xRatio, yRatio, count) => {
      if (particlesRef.current.length > 260) {
        particlesRef.current.splice(0, 60);
      }
      particlesRef.current.push(
        ...createBurstParticles(width * xRatio, height * yRatio, count)
      );
    };

    if (active) {
      launchAt(0.22, 0.24, 34);
      launchAt(0.78, 0.22, 34);
    }

    let timerId = null;
    if (active && ambientIntervalMs > 0) {
      timerId = window.setInterval(() => {
        const x = 0.12 + Math.random() * 0.76;
        const y = 0.14 + Math.random() * 0.34;
        launchAt(x, y, 28);
      }, ambientIntervalMs);
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= p.decay;
        p.rotation += p.vr;

        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;

        if (p.isConfetti) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.radius * 1.4, -p.radius * 0.7, p.radius * 2.8, p.radius * 1.4);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      if (timerId) window.clearInterval(timerId);
      window.cancelAnimationFrame(rafId);
    };
  }, [canvasRef, active, ambientIntervalMs]);

  return particlesRef;
}

/** Gentle live 2027 fireworks background for Welcome, Login, Register, and Admin Login pages. */
export function NewYear2027AmbientCanvas() {
  const canvasRef = useRef(null);
  useFireworksLoop(canvasRef, { active: true, ambientIntervalMs: 1450 });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

/** Global celebration burst triggered whenever a user logs in, registers, or opens Admin. */
export function Global2027Celebration() {
  const canvasRef = useRef(null);
  const particlesRef = useFireworksLoop(canvasRef, {
    active: false,
    ambientIntervalMs: 0,
  });
  const [banner, setBanner] = useState(null);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    const handleCelebrate = (event) => {
      const detail = event.detail || {};
      setBanner(detail);

      const width = window.innerWidth;
      const height = window.innerHeight;
      const spots = [
        [0.18, 0.22],
        [0.5, 0.18],
        [0.82, 0.24],
        [0.32, 0.35],
        [0.68, 0.32],
      ];

      spots.forEach(([xr, yr], idx) => {
        window.setTimeout(() => {
          particlesRef.current.push(
            ...createBurstParticles(width * xr, height * yr, 46)
          );
        }, idx * 170);
      });

      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setBanner(null);
      }, 3600);
    };

    window.addEventListener(CELEBRATE_EVENT, handleCelebrate);
    return () => {
      window.removeEventListener(CELEBRATE_EVENT, handleCelebrate);
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [particlesRef]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />

      {banner && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-2027 pointer-events-none fixed left-1/2 top-20 z-50 w-[92vw] max-w-md"
        >
          <div className="flex items-center gap-3.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-slate-950 via-indigo-950 to-violet-950 px-4 py-3 text-white shadow-2xl shadow-indigo-900/40 ring-1 ring-white/15">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-400 text-slate-950 shadow-md">
              <PartyPopper className="h-6 w-6 animate-bounce" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                  {banner.badge}
                </span>
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300" />
              </div>
              <p className="mt-0.5 truncate text-sm font-extrabold text-white">
                {banner.title}
              </p>
              <p className="truncate text-xs text-indigo-200">{banner.subtitle}</p>
            </div>
            <span className="animate-shimmer-2027 bg-gradient-to-r from-amber-200 via-yellow-400 to-pink-300 bg-clip-text text-xl font-black tracking-tight text-transparent">
              2027
            </span>
          </div>
        </div>
      )}
    </>
  );
}
