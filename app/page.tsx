"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Fraunces, DM_Sans, JetBrains_Mono } from "next/font/google";

/* -------------------------------------------------------------------------- */
/*  Fonts                                                                      */
/* -------------------------------------------------------------------------- */

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const FD = "font-[family-name:var(--font-display)]";
const FM = "font-[family-name:var(--font-mono)]";

/* Gradient text helper (violet -> cyan) */
const GRAD_TEXT =
  "bg-[linear-gradient(100deg,#3d2412_0%,#a8714a_100%)] bg-clip-text text-transparent";
/* Elegant italic accent used inside headings */
const ACC = `${GRAD_TEXT} italic pr-[0.06em]`;

/* -------------------------------------------------------------------------- */
/*  Global CSS (keyframes only – everything else is Tailwind)                  */
/* -------------------------------------------------------------------------- */

const css = `
html{scroll-behavior:smooth;scroll-padding-top:84px}
@keyframes qd-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes qd-orbit{to{transform:rotate(360deg)}}
@keyframes qd-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes qd-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes qd-marquee{to{transform:translateX(-50%)}}
@keyframes qd-pulse{0%{box-shadow:0 0 0 0 rgba(193,154,107,0.48)}100%{box-shadow:0 0 0 10px rgba(193,154,107,0.0)}}
@keyframes qd-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes qd-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;

/* -------------------------------------------------------------------------- */
/*  Small utilities                                                            */
/* -------------------------------------------------------------------------- */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        on ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function CountUp({
  to,
  decimals = 0,
  suffix = "",
}: {
  to: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = 1600;
      const tick = (t: number) => {
        const p = Math.min((t - start) / dur, 1);
        setVal(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* Card with a cursor-following spotlight */
function SpotCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onMouseMove={onMove}
      className={`group relative overflow-hidden rounded-3xl border border-[#3a2515]/[0.08] bg-[#faf6f1] transition-all duration-300 hover:-translate-y-1 hover:border-[#3a2515]/[0.16] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgba(154,98,56,0.09),transparent_45%)]" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  sub,
  center = true,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <span
        className={`${FM} inline-flex items-center gap-2 rounded-full border border-[#3a2515]/10 bg-[#6b4226]/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[#8a5a3b]`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#c19a6b]" />
        {eyebrow}
      </span>
      <h2
        className={`${FD} mt-5 text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl`}
      >
        {title}
      </h2>
      {sub && (
        <p className="mt-5 text-base leading-relaxed text-[#6f655c] sm:text-lg">
          {sub}
        </p>
      )}
    </Reveal>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-[18px] w-[18px] shrink-0 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.14" />
      <path
        d="m6 10.2 2.7 2.7L14 7.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function BtnPrimary({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`group/btn inline-flex items-center justify-center gap-2 rounded-full bg-[#17120e] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(23,18,14,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8a5a3b] hover:shadow-[0_14px_36px_-10px_rgba(138,90,59,0.6)] ${className}`}
    >
      {children}
      <Arrow />
    </a>
  );
}

function BtnGhost({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#3a2515]/20 bg-white px-6 py-3 text-sm font-semibold text-[#17120e] transition-all duration-300 hover:border-[#17120e] hover:bg-[#17120e] hover:text-white ${className}`}
    >
      {children}
    </a>
  );
}

/* -------------------------------------------------------------------------- */
/*  Logo                                                                       */
/* -------------------------------------------------------------------------- */

function Logo() {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="Qubit Dynamics home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,#17120e,#8a5a3b)] shadow-[0_6px_20px_-6px_rgba(60,36,18,0.5)] transition-transform duration-500 group-hover:rotate-[20deg]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
          <circle cx="12" cy="12" r="1.8" fill="#fff" stroke="none" />
        </svg>
      </span>
      <span className={`${FD} text-lg font-medium tracking-tight`}>
        Qubit<span className="opacity-60"> Dynamics</span>
      </span>
    </a>
  );
}

/* -------------------------------------------------------------------------- */
/*  Navbar                                                                     */
/* -------------------------------------------------------------------------- */

const NAV = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "FAQ", href: "#faq" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-[#3a2515]/[0.07] bg-[#fffdfb]/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                className="relative rounded-full px-4 py-2 text-sm text-[#6f655c] transition-colors duration-200 hover:text-[#17120e] after:absolute after:inset-x-4 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-[#c19a6b] after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <a href="#" className="px-3 py-2 text-sm text-[#6f655c] transition-colors hover:text-[#17120e]">
            Log in
          </a>
          <BtnPrimary href="#pricing" className="!px-5 !py-2.5">
            Start free
          </BtnPrimary>
        </div>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#3a2515]/10 bg-[#6b4226]/[0.05] lg:hidden"
        >
          <span
            className={`absolute h-0.5 w-5 rounded bg-[#17120e] transition-all duration-300 ${
              open ? "rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 rounded bg-[#17120e] transition-all duration-300 ${
              open ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 rounded bg-[#17120e] transition-all duration-300 ${
              open ? "-rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </nav>

      {/* mobile panel */}
      <div
        className={`grid overflow-hidden transition-all duration-300 lg:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0">
          <div className="flex flex-col gap-1 px-5 pb-6 pt-2 sm:px-8">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base text-[#3d352e] transition-colors hover:bg-[#6b4226]/[0.06]"
              >
                {n.label}
              </a>
            ))}
            <div className="mt-3 flex gap-3">
              <BtnGhost href="#" className="flex-1">Log in</BtnGhost>
              <BtnPrimary href="#pricing" className="flex-1">Start free</BtnPrimary>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero                                                                       */
/* -------------------------------------------------------------------------- */

function NodeField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let pts: P[] = [];

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (!reduce) {
        for (const p of pts) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 140) {
            ctx.strokeStyle = `rgba(120,76,44,${(1 - d / 140) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = "rgba(120,76,44,0.5)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const r = c.getBoundingClientRect();
      w = r.width;
      h = r.height;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 15000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
      }));
      if (reduce) draw();
    };

    resize();
    if (!reduce) draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_50%_35%,black_10%,transparent_70%)]"
    />
  );
}

function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-18%] h-[620px] w-[920px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(154,98,56,0.17),transparent)] blur-2xl" />
        <div className="absolute right-[-10%] top-[20%] h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(193,154,107,0.112),transparent)] blur-2xl" />
        <NodeField />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_70%,#fffdfb)]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <a
            href="#features"
            style={{ animation: "qd-rise .8s ease-out both" }}
            className="group inline-flex items-center gap-3 rounded-full border border-[#3a2515]/10 bg-[#6b4226]/[0.05] py-1.5 pl-2 pr-4 text-[13px] text-[#3d352e] backdrop-blur transition-colors hover:border-[#3a2515]/20"
          >
            <span className={`${FM} rounded-full bg-[#c19a6b]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#8a5a3b]`}>
              NEW
            </span>
            Scenario Engine 2.0 is live
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </a>

          <h1
            style={{ animation: "qd-rise .9s .1s ease-out both" }}
            className={`${FD} mt-8 text-[44px] font-medium leading-[1.02] tracking-[-0.03em] sm:text-7xl lg:text-[88px]`}
          >
            Simulate every future.
            <br />
            <span className={ACC}>Ship the best one.</span>
          </h1>

          <p
            style={{ animation: "qd-rise 1s .2s ease-out both" }}
            className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[#6f655c] sm:text-xl"
          >
            Qubit Dynamics turns your raw data into probabilistic forecasts and
            optimizes pricing, capacity and supply decisions across thousands of
            scenarios — in seconds, not sprints.
          </p>

          <div
            style={{ animation: "qd-rise 1s .3s ease-out both" }}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <BtnPrimary href="#pricing" className="w-full sm:w-auto">
              Start free for 14 days
            </BtnPrimary>
            <BtnGhost href="#how" className="w-full sm:w-auto">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M6 4.5v11l9-5.5-9-5.5Z" />
              </svg>
              See how it works
            </BtnGhost>
          </div>
          <p className={`${FM} mt-5 text-xs text-[#9a8f84]`}>
            No credit card · SOC 2 Type II · Cancel anytime
          </p>
        </div>

        <DashboardMock />

        {/* stats */}
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-8 text-center sm:grid-cols-3">
          {[
            { to: 12, dec: 0, suf: "M+", label: "scenarios simulated daily" },
            { to: 99.98, dec: 2, suf: "%", label: "platform uptime, trailing 12 mo" },
            { to: 8, dec: 0, suf: "×", label: "faster planning cycles" },
          ].map((s) => (
            <div key={s.label}>
              <div className={`${FD} text-4xl font-medium tracking-tight sm:text-5xl`}>
                <span className={GRAD_TEXT}>
                  <CountUp to={s.to} decimals={s.dec} suffix={s.suf} />
                </span>
              </div>
              <div className="mt-2 text-sm text-[#6f655c]">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dashboard mockup                                                           */
/* -------------------------------------------------------------------------- */

const ACTUAL = [60, 72, 66, 84, 92, 88, 104, 112, 108, 126, 134, 130];
const FORECAST = [130, 141, 148, 160, 171, 178, 192, 205, 214, 226, 238, 250];

function DashboardMock() {
  const wrap = useRef<HTMLDivElement>(null);
  const W = 640;
  const H = 230;
  const step = W / 23;
  const y = (v: number) => H - 24 - v * 0.7;

  const { actualPath, fcPath, band, areaPath } = useMemo(() => {
    const ap = ACTUAL.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const fp = FORECAST.map(
      (v, i) => `${i ? "L" : "M"}${((i + 11) * step).toFixed(1)} ${y(v).toFixed(1)}`,
    ).join(" ");
    const up = FORECAST.map((v, i) => `${((i + 11) * step).toFixed(1)} ${y(v + i * 4.2).toFixed(1)}`);
    const lo = FORECAST.map((v, i) => `${((i + 11) * step).toFixed(1)} ${y(v - i * 4.2).toFixed(1)}`).reverse();
    const bd = `M${up.join(" L")} L${lo.join(" L")} Z`;
    const ar = `${ap} L${(11 * step).toFixed(1)} ${H - 24} L0 ${H - 24} Z`;
    return { actualPath: ap, fcPath: fp, band: bd, areaPath: ar };
  }, [step]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1800px) rotateX(${7 - py * 5}deg) rotateY(${px * 7}deg)`;
  };
  const onLeave = () => {
    const el = wrap.current;
    if (el) el.style.transform = "perspective(1800px) rotateX(7deg) rotateY(0deg)";
  };

  const scenarios = [
    { name: "Dynamic pricing + safety stock", pct: 94, tone: "from-[#4a2c17] to-[#b98a5b]" },
    { name: "Regional capacity shift", pct: 81, tone: "from-[#8a5a3b] to-[#c9a27e]" },
    { name: "Supplier consolidation", pct: 67, tone: "from-[#d4b896] to-[#d4b896]" },
    { name: "Hold current plan", pct: 42, tone: "from-[#e2d8cc] to-[#e2d8cc]" },
  ];

  return (
    <div
      className="relative mx-auto mt-16 max-w-6xl sm:mt-20"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="absolute -inset-x-6 -bottom-10 top-10 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(154,98,56,0.175),transparent)] blur-3xl" />

      {/* floating chips */}
      <div
        style={{ animation: "qd-float 6s ease-in-out infinite" }}
        className="absolute -top-8 right-8 z-20 hidden items-center gap-3 rounded-2xl border border-[#3a2515]/10 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur-xl lg:flex xl:right-0"
      >
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c19a6b]/15 text-[#8a5a3b]">
          <Icon><path d="m5 12 4.5 4.5L19 7" /></Icon>
        </span>
        <div>
          <div className="text-sm font-medium">Optimal path found</div>
          <div className={`${FM} text-xs text-[#6f655c]`}>0.8s · 14,200 runs</div>
        </div>
      </div>
      <div
        style={{ animation: "qd-float 7s 1s ease-in-out infinite" }}
        className="absolute -bottom-7 left-8 z-20 hidden items-center gap-3 rounded-2xl border border-[#3a2515]/10 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur-xl lg:flex xl:left-0"
      >
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c28a2f]/15 text-[#b7791f]">
          <Icon><path d="M12 3v3m0 12v3M3 12h3m12 0h3m-2.6-6.4-2.1 2.1M8.7 15.3l-2.1 2.1m0-10.8 2.1 2.1m6.6 6.6 2.1 2.1" /></Icon>
        </span>
        <div>
          <div className="text-sm font-medium">Demand spike detected</div>
          <div className={`${FM} text-xs text-[#6f655c]`}>EMEA · +18% in 9 days</div>
        </div>
      </div>

      <div
        ref={wrap}
        style={{ transform: "perspective(1800px) rotateX(7deg) rotateY(0deg)" }}
        className="overflow-hidden rounded-[22px] border border-[#3a2515]/[0.12] bg-white shadow-[0_40px_100px_-30px_rgba(80,50,20,0.35)] transition-transform duration-300 ease-out will-change-transform"
      >
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-[#3a2515]/[0.07] bg-[#6b4226]/[0.02] px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <div className={`${FM} mx-auto hidden rounded-lg bg-[#6b4226]/[0.05] px-10 py-1 text-[11px] text-[#8c8176] sm:block`}>
            app.qubitdynamics.io/q4-planning
          </div>
          <span className="ml-auto h-2 w-2 rounded-full bg-[#c19a6b] [animation:qd-pulse_1.8s_infinite]" />
        </div>

        <div className="flex">
          {/* sidebar */}
          <aside className="hidden w-[60px] shrink-0 flex-col items-center gap-3 border-r border-[#3a2515]/[0.07] py-5 md:flex">
            {[
              <path key="a" d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z" />,
              <path key="b" d="M4 19V9m6 10V5m6 14v-7m4 7H3" />,
              <path key="c" d="M12 3 4 7v5c0 4.5 3.2 7.7 8 9 4.8-1.3 8-4.5 8-9V7l-8-4Z" />,
              <path key="d" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M3 12h2m14 0h2" />,
            ].map((p, i) => (
              <span
                key={i}
                className={`grid h-10 w-10 place-items-center rounded-xl ${
                  i === 0
                    ? "bg-[#17120e] text-white"
                    : "text-[#9a8f84]"
                }`}
              >
                <Icon>{p}</Icon>
              </span>
            ))}
          </aside>

          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className={`${FD} text-lg font-medium`}>Q4 Demand Planning</div>
                <div className={`${FM} text-[11px] text-[#8c8176]`}>Updated 12 seconds ago</div>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="rounded-lg border border-[#3a2515]/10 bg-[#6b4226]/[0.04] px-3 py-1.5 text-[#3d352e]">Last 90 days</span>
                <span className="rounded-lg bg-[#17120e] px-3 py-1.5 font-medium text-white">Run simulation</span>
              </div>
            </div>

            {/* KPIs */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
              {[
                { k: "Forecast accuracy", v: "97.4%", d: "+2.1%", up: true },
                { k: "Projected revenue", v: "$4.82M", d: "+12.6%", up: true },
                { k: "Stockout risk", v: "3.2%", d: "−41%", up: true },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border border-[#3a2515]/[0.07] bg-[#faf6f1] p-3 sm:p-4">
                  <div className="truncate text-[10px] text-[#8c8176] sm:text-xs">{s.k}</div>
                  <div className={`${FD} mt-1 text-lg font-medium sm:text-2xl`}>{s.v}</div>
                  <div className={`${FM} mt-0.5 text-[10px] text-[#8a5a3b] sm:text-xs`}>{s.d}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
              {/* chart */}
              <div className="rounded-xl border border-[#3a2515]/[0.07] bg-[#faf6f1] p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#3d352e]">Revenue forecast</span>
                  <span className="flex items-center gap-3 text-[#8c8176]">
                    <span className="flex items-center gap-1.5"><i className="h-0.5 w-3 rounded bg-[#17120e]" />Actual</span>
                    <span className="flex items-center gap-1.5"><i className="h-0.5 w-3 rounded bg-[#9a6238]" />Forecast</span>
                  </span>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Revenue forecast chart with confidence band">
                  <defs>
                    <linearGradient id="qd-area" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#17120e" stopOpacity="0.1" />
                      <stop offset="1" stopColor="#17120e" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="qd-band" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#9a6238" stopOpacity="0.22" />
                      <stop offset="1" stopColor="#9a6238" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>
                  {[0, 1, 2, 3].map((i) => (
                    <line key={i} x1="0" x2={W} y1={30 + i * 50} y2={30 + i * 50} stroke="rgba(60,36,18,0.09)" strokeDasharray="3 6" />
                  ))}
                  <path d={areaPath} fill="url(#qd-area)" />
                  <path d={band} fill="url(#qd-band)" style={{ animation: "qd-fade 1.2s 1.4s ease-out both" }} />
                  <path
                    d={actualPath}
                    pathLength={1}
                    fill="none"
                    stroke="#17120e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: 1, animation: "qd-draw 1.6s ease-out both" }}
                  />
                  <path
                    d={fcPath}
                    pathLength={1}
                    fill="none"
                    stroke="#9a6238"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: 1, animation: "qd-draw 1.6s 1.1s ease-out both" }}
                  />
                  <line x1={11 * step} x2={11 * step} y1="10" y2={H - 24} stroke="rgba(60,36,18,0.3)" strokeDasharray="4 4" />
                  <circle cx={11 * step} cy={y(130)} r="5" fill="#fff" stroke="#17120e" strokeWidth="2" />
                  <text x={11 * step + 8} y="22" fontSize="10" fill="#6f655c" fontFamily="monospace">TODAY</text>
                </svg>
              </div>

              {/* ranking */}
              <div className="rounded-xl border border-[#3a2515]/[0.07] bg-[#faf6f1] p-4">
                <div className="mb-3 text-xs font-medium text-[#3d352e]">Scenario ranking</div>
                <ul className="space-y-3.5">
                  {scenarios.map((s, i) => (
                    <li key={s.name}>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                        <span className="truncate text-[#3d352e]">{s.name}</span>
                        <span className={`${FM} text-[#6f655c]`}>{s.pct}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#6b4226]/[0.07]">
                        <div
                          style={{
                            width: `${s.pct}%`,
                            animation: `qd-grow 1.2s ${0.6 + i * 0.15}s ease-out both`,
                          }}
                          className={`h-full origin-left rounded-full bg-gradient-to-r ${s.tone}`}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-lg border border-[#c19a6b]/20 bg-[#c19a6b]/[0.07] p-3 text-[11px] leading-relaxed text-[#5c3a21]">
                  Recommended: adopt scenario 1 for an estimated{" "}
                  <b className="text-[#17120e]">+$312K</b> margin uplift.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Logo marquee                                                               */
/* -------------------------------------------------------------------------- */

function Marquee() {
  const names = ["Northwind", "HELIO", "Parallax", "Orbitly", "Vertex&Co", "Lumen", "Kestrel", "Atlas Freight"];
  const row = [...names, ...names];
  return (
    <section aria-label="Trusted by" className="border-y border-[#3a2515]/[0.06] bg-[#faf6f1] py-10">
      <p className={`${FM} mb-7 text-center text-[11px] uppercase tracking-[0.2em] text-[#9a8f84]`}>
        Trusted by planning teams at fast-moving companies
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        <div className="flex w-max gap-16 [animation:qd-marquee_32s_linear_infinite] hover:[animation-play-state:paused]">
          {row.map((n, i) => (
            <span
              key={i}
              className={`${FD} whitespace-nowrap text-2xl font-medium tracking-tight text-[#3a2515]/30 transition-colors hover:text-[#3a2515]/70`}
            >
              {n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Features                                                                   */
/* -------------------------------------------------------------------------- */

const FEATURES: {
  title: string;
  body: string;
  tag: string;
  span: string;
  color: string;
  icon: ReactNode;
}[] = [
  {
    title: "Probabilistic forecasting",
    body: "Stop betting on a single number. Get full probability distributions with confidence bands that tighten as your data grows — and explain themselves.",
    tag: "Core",
    span: "lg:col-span-4",
    color: "text-[#8a5a3b] bg-[#8a5a3b]/10",
    icon: <path d="M3 17c3 0 3-10 6-10s3 10 6 10 3-6 6-6M3 21h18" />,
  },
  {
    title: "Scenario engine",
    body: "Branch any plan into thousands of what-ifs and compare them side by side.",
    tag: "12M runs/day",
    span: "lg:col-span-2",
    color: "text-[#17120e] bg-[#17120e]/[0.07]",
    icon: <path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M6 3 3 6m3-3 3 3m9 15-3-3m3 3 3-3" />,
  },
  {
    title: "Live connectors",
    body: "Snowflake, BigQuery, Postgres, Salesforce, Shopify and 70+ more. No pipelines to babysit.",
    tag: "70+ sources",
    span: "lg:col-span-2",
    color: "text-[#a8714a] bg-[#c19a6b]/20",
    icon: <path d="M9 7V3m6 4V3M7 7h10v4a5 5 0 0 1-10 0V7Zm5 9v5" />,
  },
  {
    title: "Autonomous optimizer",
    body: "Define your goals and guardrails once. Qubit searches the decision space and surfaces the plan that wins — with the receipts to prove it, and one-click approvals to ship it.",
    tag: "Auto-pilot",
    span: "lg:col-span-4",
    color: "text-[#6b4226] bg-[#6b4226]/10",
    icon: <path d="m13 3-8 11h6l-1 7 8-11h-6l1-7Z" />,
  },
  {
    title: "Shared workspaces",
    body: "Comment on any chart, branch a model, and review changes like code — with full version history.",
    tag: "Teams",
    span: "lg:col-span-3",
    color: "text-[#a8625a] bg-[#a8625a]/10",
    icon: <path d="M16 11a3 3 0 1 0 0-6m-8 6a3 3 0 1 1 0-6m8 6c3 0 5 2 5 5v2h-4m-9-7c-3 0-5 2-5 5v2h12v-2c0-3-2-5-5-5" />,
  },
  {
    title: "Enterprise-grade security",
    body: "SOC 2 Type II, SSO/SAML, field-level encryption and regional data residency, built in from day one.",
    tag: "SOC 2",
    span: "lg:col-span-3",
    color: "text-[#17120e] bg-[#c19a6b]/25",
    icon: <path d="M12 3 4 6v6c0 4.4 3.1 7.6 8 9 4.9-1.4 8-4.6 8-9V6l-8-3Zm-3 9 2 2 4-4" />,
  },
];

function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHead
        eyebrow="Features"
        title={
          <>
            Everything you need to <span className={ACC}>decide with confidence</span>
          </>
        }
        sub="One platform for forecasting, simulation and optimization — built so analysts, operators and executives all work from the same truth."
      />

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 90} className={`${f.span} h-full`}>
            <SpotCard className="h-full">
              <div className="flex h-full flex-col p-7">
                <div className="flex items-start justify-between">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${f.color} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                    <Icon>{f.icon}</Icon>
                  </span>
                  <span className={`${FM} rounded-full border border-[#3a2515]/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#6f655c]`}>
                    {f.tag}
                  </span>
                </div>
                <h3 className={`${FD} mt-8 text-xl font-medium tracking-tight`}>{f.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f655c]">{f.body}</p>
              </div>
            </SpotCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  How it works                                                               */
/* -------------------------------------------------------------------------- */

const STEPS = [
  {
    n: "01",
    title: "Connect your data",
    body: "Link your warehouse, ERP or storefront in a few clicks. Qubit profiles and cleans everything automatically.",
    code: "connect snowflake --read-only",
  },
  {
    n: "02",
    title: "Model your business",
    body: "Pick a template or describe your levers in plain language. Constraints, costs and goals become a living model.",
    code: "model.add(lever=\"price\", range=[-15%, +20%])",
  },
  {
    n: "03",
    title: "Simulate the futures",
    body: "Thousands of scenarios run in parallel, each with its own probability, risk profile and expected outcome.",
    code: "simulate --runs 14200 → done in 0.8s",
  },
  {
    n: "04",
    title: "Decide and deploy",
    body: "Approve the winning plan and push it straight to your tools. Qubit keeps learning from what actually happens.",
    code: "deploy scenario#1 --to erp,slack",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="relative border-y border-[#3a2515]/[0.06] bg-[linear-gradient(to_bottom,rgba(154,98,56,0.025),transparent)]">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead
            center={false}
            eyebrow="How it works"
            title={
              <>
                From messy data to a <span className={ACC}>confident decision</span> in four steps
              </>
            }
            sub="Most teams are live in under a day. No data science team required — but plenty of depth when you want it."
          />
          <Reveal delay={150} className="mt-8">
            <BtnGhost href="#pricing">Compare plans</BtnGhost>
          </Reveal>
        </div>

        <ol className="relative space-y-6">
          <span className="absolute bottom-6 left-[27px] top-6 hidden w-px bg-[linear-gradient(to_bottom,#8a5a3b,#c19a6b,transparent)] opacity-50 sm:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <li className="group relative flex gap-5 sm:gap-7">
                <span className={`${FD} relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#3a2515]/10 bg-white text-lg font-medium text-[#a9784f] transition-all duration-300 group-hover:border-[#8a5a3b]/60 group-hover:bg-[#8a5a3b]/15 group-hover:text-[#17120e]`}>
                  {s.n}
                </span>
                <div className="min-w-0 flex-1 rounded-3xl border border-[#3a2515]/[0.08] bg-[#faf6f1] p-6 transition-all duration-300 group-hover:border-[#3a2515]/[0.16] group-hover:bg-[#6b4226]/[0.05]">
                  <h3 className={`${FD} text-xl font-medium tracking-tight`}>{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#6f655c]">{s.body}</p>
                  <div className={`${FM} mt-4 overflow-x-auto whitespace-nowrap rounded-xl bg-[#17120e] px-4 py-2.5 text-xs text-[#e6c9a3]`}>
                    <span className="text-[#9a8f84]">$ </span>
                    {s.code}
                  </div>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pricing                                                                    */
/* -------------------------------------------------------------------------- */

const PLANS = [
  {
    name: "Starter",
    desc: "For small teams validating their first models.",
    monthly: 39,
    annual: 31,
    cta: "Start free trial",
    popular: false,
    features: [
      "3 active models",
      "50K scenario runs / month",
      "10 data connectors",
      "Email support",
      "7-day version history",
    ],
  },
  {
    name: "Pro",
    desc: "For growing teams that run their business on forecasts.",
    monthly: 99,
    annual: 79,
    cta: "Start free trial",
    popular: true,
    features: [
      "Unlimited models",
      "2M scenario runs / month",
      "All 70+ connectors",
      "Autonomous optimizer",
      "Shared workspaces & roles",
      "Priority chat support",
    ],
  },
  {
    name: "Enterprise",
    desc: "For organizations with scale, security and compliance needs.",
    monthly: null,
    annual: null,
    cta: "Talk to sales",
    popular: false,
    features: [
      "Unlimited scenario runs",
      "SSO / SAML & SCIM",
      "Private cloud or VPC deploy",
      "Custom SLAs & uptime",
      "Dedicated success engineer",
    ],
  },
];

function Pricing() {
  const [annual, setAnnual] = useState(true);

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHead
        eyebrow="Pricing"
        title={
          <>
            Simple plans that <span className={ACC}>scale with you</span>
          </>
        }
        sub="Start free for 14 days. Upgrade when your models outgrow your plan — never before."
      />

      <Reveal delay={100} className="mt-10 flex justify-center">
        <div className="relative inline-flex rounded-full border border-[#3a2515]/10 bg-[#6b4226]/[0.04] p-1 text-sm">
          <button
            onClick={() => setAnnual(false)}
            className={`rounded-full px-6 py-2 font-medium transition-all duration-300 ${!annual ? "bg-[#17120e] text-white" : "text-[#6f655c] hover:text-[#17120e]"}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`flex items-center gap-2 rounded-full px-6 py-2 font-medium transition-all duration-300 ${annual ? "bg-[#17120e] text-white" : "text-[#6f655c] hover:text-[#17120e]"}`}
          >
            Annual
            <span className={`${FM} rounded-full bg-[#8a5a3b] px-2 py-0.5 text-[10px] font-semibold text-white`}>
              −20%
            </span>
          </button>
        </div>
      </Reveal>

      <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
        {PLANS.map((p, i) => {
          const price = annual ? p.annual : p.monthly;
          return (
            <Reveal key={p.name} delay={i * 100} className="h-full">
              <div
                className={`relative h-full rounded-[28px] p-px transition-transform duration-300 hover:-translate-y-1.5 ${
                  p.popular
                    ? "bg-[linear-gradient(160deg,#6b4226,#d4a574_60%,rgba(107,66,38,0.15))] shadow-[0_30px_70px_-30px_rgba(107,66,38,0.45)]"
                    : "bg-[#6b4226]/[0.09]"
                }`}
              >
                {p.popular && (
                  <span className={`${FM} absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#8a5a3b] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white`}>
                    Most popular
                  </span>
                )}
                <div className={`flex h-full flex-col rounded-[27px] ${p.popular ? "bg-[#fbf5ec]" : "bg-white"} p-8`}>
                  <h3 className={`${FD} text-2xl font-medium`}>{p.name}</h3>
                  <p className="mt-2 min-h-[44px] text-sm leading-relaxed text-[#6f655c]">{p.desc}</p>

                  <div className="mt-6 flex items-end gap-1.5">
                    {price === null ? (
                      <span className={`${FD} text-5xl font-medium tracking-tight`}>Custom</span>
                    ) : (
                      <span
                        key={annual ? "a" : "m"}
                        style={{ animation: "qd-fade .4s ease-out both" }}
                        className="flex items-end gap-1.5"
                      >
                        <span className={`${FD} text-5xl font-medium tracking-tight`}>${price}</span>
                        <span className="pb-1.5 text-sm text-[#6f655c]">/ seat / mo</span>
                      </span>
                    )}
                  </div>
                  <div className={`${FM} mt-1 h-4 text-[11px] text-[#9a8f84]`}>
                    {price !== null && (annual ? "billed annually" : "billed monthly")}
                  </div>

                  <a
                    href="#"
                    className={`mt-7 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ${
                      p.popular
                        ? "bg-[#17120e] text-white hover:bg-[#8a5a3b] hover:shadow-[0_10px_30px_-8px_rgba(138,90,59,0.5)]"
                        : "border border-[#3a2515]/15 bg-[#6b4226]/[0.04] text-[#17120e] hover:bg-[#6b4226]/[0.1]"
                    }`}
                  >
                    {p.cta}
                  </a>

                  <ul className="mt-8 space-y-3.5 border-t border-[#3a2515]/[0.07] pt-8">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-[#3d352e]">
                        <Check className={p.popular ? "text-[#8a5a3b]" : "text-[#a9784f]"} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Testimonials                                                               */
/* -------------------------------------------------------------------------- */

const TESTIMONIALS = [
  {
    quote:
      "We used to argue about whose spreadsheet was right. Now we argue about which scenario to pick — a much better problem to have. Planning cycles dropped from three weeks to two days.",
    name: "Amara Okafor",
    role: "VP Operations, Northwind",
    grad: "from-[#8a5a3b] to-[#c9a27e]",
    offset: "",
  },
  {
    quote:
      "The confidence bands changed how our execs read forecasts. Qubit paid for itself the first quarter by flagging a stockout we would have missed.",
    name: "Daniel Reyes",
    role: "Head of Supply Chain, Helio",
    grad: "from-[#c19a6b] to-[#8a5a3b]",
    offset: "lg:translate-y-8",
  },
  {
    quote:
      "Setup took an afternoon. Our analysts stopped babysitting pipelines and started testing ideas. It feels like we added a whole data science team overnight.",
    name: "Priya Nair",
    role: "CFO, Parallax",
    grad: "from-[#d9b48b] to-[#a8625a]",
    offset: "",
  },
];

function Testimonials() {
  return (
    <section id="customers" className="relative border-y border-[#3a2515]/[0.06] bg-[#faf6f1]">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <SectionHead
          eyebrow="Customers"
          title={
            <>
              Teams that <span className={ACC}>stopped guessing</span>
            </>
          }
          sub="Rated 4.9 / 5 by 1,200+ planners, finance leads and operators."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:pb-8">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 100} className={t.offset}>
              <figure className="group relative h-full overflow-hidden rounded-3xl border border-[#3a2515]/[0.08] bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#3a2515]/[0.18]">
                <span className={`${FD} pointer-events-none absolute -right-2 -top-6 text-[140px] leading-none text-[#3a2515]/[0.04]`}>
                  ”
                </span>
                <div className="flex gap-1 text-[#b7791f]" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <svg key={k} viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d="m10 1.5 2.5 5.3 5.8.8-4.2 4.1 1 5.8L10 14.7 4.9 17.5l1-5.8L1.7 7.6l5.8-.8L10 1.5Z" />
                    </svg>
                  ))}
                </div>
                <blockquote className="mt-5 text-[17px] leading-relaxed text-[#2a231d]">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-3.5">
                  <span className={`${FD} grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br ${t.grad} text-base font-medium text-white`}>
                    {t.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </span>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-[#6f655c]">{t.role}</div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  FAQ                                                                        */
/* -------------------------------------------------------------------------- */

const FAQS = [
  {
    q: "How is Qubit Dynamics different from a BI or forecasting tool?",
    a: "BI tools show you what happened and classic forecasting gives you one number. Qubit models uncertainty, simulates thousands of what-if scenarios, and recommends the decision with the best risk-adjusted outcome — then helps you deploy it.",
  },
  {
    q: "Do I need a data science team to get value?",
    a: "No. Templates and plain-language modeling get most teams live in under a day. If you do have data scientists, they can bring their own models through our Python SDK and use Qubit as the simulation and decision layer.",
  },
  {
    q: "Where does my data live, and is it secure?",
    a: "Connectors are read-only by default. Data is encrypted in transit and at rest, and we are SOC 2 Type II certified. Enterprise customers can choose regional data residency or deploy in their own VPC.",
  },
  {
    q: "Can I change plans or cancel at any time?",
    a: "Yes. Upgrade, downgrade or cancel whenever you like from your billing settings. Annual plans are prorated if you change mid-term, and every plan starts with a 14-day free trial — no card required.",
  },
  {
    q: "What does a scenario run actually cost me?",
    a: "Each plan includes a monthly pool of runs. A typical planning session uses a few thousand. If you hit your limit we will tell you ahead of time — we never throttle silently or bill surprise overages.",
  },
  {
    q: "Which tools do you integrate with?",
    a: "70+ sources including Snowflake, BigQuery, Postgres, Salesforce, NetSuite, Shopify and Google Sheets, plus a REST API and webhooks for anything custom. Approved plans can be pushed to your ERP, Slack or Jira.",
  },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <div>
        <SectionHead
          center={false}
          eyebrow="FAQ"
          title={
            <>
              Questions, <span className={ACC}>answered</span>
            </>
          }
          sub="Can’t find what you’re looking for? Our team replies in under an hour during business days."
        />
        <Reveal delay={150} className="mt-8">
          <BtnGhost href="mailto:hello@qubitdynamics.io">Contact support</BtnGhost>
        </Reveal>
      </div>

      <div className="space-y-3">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={f.q} delay={i * 60}>
              <div
                className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                  isOpen
                    ? "border-[#8a5a3b]/40 bg-[#8a5a3b]/[0.07]"
                    : "border-[#3a2515]/[0.08] bg-[#faf6f1] hover:border-[#3a2515]/[0.16]"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className={`${FD} text-[17px] font-medium tracking-tight`}>{f.q}</span>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#3a2515]/15 transition-all duration-300 ${
                      isOpen ? "rotate-45 border-[#17120e] bg-[#17120e] text-white" : ""
                    }`}
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <path d="M10 4v12M4 10h12" />
                    </svg>
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="px-6 pb-6 text-[15px] leading-relaxed text-[#6f655c]">{f.a}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Final CTA                                                                  */
/* -------------------------------------------------------------------------- */

function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-32">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[36px] border border-white/10 bg-[#17120e] text-[#f5efe8] px-6 py-16 text-center sm:px-16 sm:py-24">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(176,128,84,0.405),transparent),radial-gradient(40%_60%_at_100%_100%,rgba(212,165,116,0.11),transparent)]" />
          {/* orbit rings */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] [animation:qd-orbit_40s_linear_infinite]">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-[#d4a574] shadow-[0_0_20px_#d4a574]" />
          </div>
          <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08] [animation:qd-orbit_26s_linear_infinite_reverse]">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-[#c89b6d] shadow-[0_0_20px_#a9784f]" />
          </div>

          <h2 className={`${FD} mx-auto max-w-3xl text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl`}>
            Your next best decision is already <span className="italic text-[#e0bd94]">in the data.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base text-[#d6cabd] sm:text-lg">
            Join 1,200+ teams planning with Qubit Dynamics. Set up in an afternoon, see results by Friday.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BtnPrimary href="#pricing" className="w-full !bg-[#f5efe8] !text-[#17120e] hover:!bg-[#e0bd94] sm:w-auto">Start free for 14 days</BtnPrimary>
            <BtnGhost href="mailto:sales@qubitdynamics.io" className="w-full !border-white/25 !bg-transparent !text-white hover:!bg-white hover:!text-[#17120e] sm:w-auto">Book a demo</BtnGhost>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Footer                                                                     */
/* -------------------------------------------------------------------------- */

const FOOT = [
  { title: "Product", links: ["Features", "Scenario Engine", "Integrations", "Changelog", "Roadmap"] },
  { title: "Company", links: ["About", "Careers", "Blog", "Press kit", "Contact"] },
  { title: "Resources", links: ["Documentation", "API reference", "Templates", "Community", "Status"] },
  { title: "Legal", links: ["Privacy", "Terms", "Security", "DPA", "Cookies"] },
];

function Footer() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <footer className="border-t border-white/[0.07] bg-[#120e0b] text-[#f5efe8]">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#b9ada0]">
              The decision engine for teams who’d rather simulate the future than guess at it.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setDone(true);
              }}
              className="mt-7 flex max-w-sm gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1.5 transition-colors focus-within:border-[#a9784f]/60"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-[#8c7f72] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#17120e] transition-colors hover:bg-[#d4a574]"
              >
                {done ? "Subscribed ✓" : "Subscribe"}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOT.map((c) => (
              <div key={c.title}>
                <h4 className={`${FM} text-[11px] uppercase tracking-[0.18em] text-[#8c7f72]`}>{c.title}</h4>
                <ul className="mt-5 space-y-3">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-sm text-[#d6cabd] transition-colors hover:text-white">
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/[0.07] pt-8 sm:flex-row">
          <p className="text-xs text-[#8c7f72]">© 2026 Qubit Dynamics, Inc. All rights reserved.</p>
          <div className="flex items-center gap-2">
            {[
              { n: "X", d: "M4 4l16 16M20 4 4 20" },
              { n: "GitHub", d: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" },
              { n: "LinkedIn", d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" },
            ].map((s) => (
              <a
                key={s.n}
                href="#"
                aria-label={s.n}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-[#b9ada0] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a574]/50 hover:text-[#d4a574]"
              >
                <Icon><path d={s.d} /></Icon>
              </a>
            ))}
          </div>
          <p className={`${FM} flex items-center gap-2 text-xs text-[#8c7f72]`}>
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4a574] [animation:qd-pulse_1.8s_infinite]" />
            All systems operational
          </p>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function Page() {
  return (
    <div
      className={`${display.variable} ${sans.variable} ${mono.variable} min-h-screen overflow-x-clip bg-[#fffdfb] font-[family-name:var(--font-sans)] text-[#17120e] antialiased selection:bg-[#8a5a3b]/30`}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Features />
        <HowItWorks />
        <Pricing />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}