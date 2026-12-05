'use client';

import React, { useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Globe2,
  Layers,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';

export interface LandingHeroProps {
  onStartWithAI: () => void;
}

export default function LandingHero({ onStartWithAI }: LandingHeroProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleScrollToExplorer = () => {
    setMenuOpen(false);
    onStartWithAI();
  };

  return (
    <section
      aria-label="LeadEngine AI Hero"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#050614] via-[#080822] to-[#0b0a2a] text-white"
    >
      {/* Atmospheric Background: Top-left Cyan Pixelated Nebula + Lower-left Crimson Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top-left cyan nebula */}
        <div
          className="absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full opacity-55 blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(34,211,238,0.42) 0%, rgba(56,189,248,0.18) 45%, transparent 72%)',
          }}
        />
        {/* Subtle pixelated / dithered dot matrix over top-left & center */}
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(rgba(125, 211, 252, 0.45) 1px, transparent 1px)',
            backgroundSize: '8px 8px',
            maskImage:
              'radial-gradient(ellipse 75% 70% at 28% 32%, black 20%, transparent 75%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 70% at 28% 32%, black 20%, transparent 75%)',
          }}
        />
        {/* Lower-left crimson ambient glow */}
        <div
          className="absolute -bottom-28 -left-20 h-[460px] w-[460px] rounded-full opacity-50 blur-[100px]"
          style={{
            background:
              'radial-gradient(circle, rgba(220,38,38,0.45) 0%, rgba(153,27,27,0.2) 50%, transparent 75%)',
          }}
        />
        {/* Right-side deep indigo/violet aura */}
        <div
          className="absolute right-[-10%] top-[18%] h-[540px] w-[540px] rounded-full opacity-40 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.35) 0%, rgba(79,70,229,0.12) 55%, transparent 75%)',
          }}
        />
      </div>

      {/* Dramatic Amber-Yellow to Crimson-Red Doorway Portal & Silhouette (Center-Left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[14%] right-[32%] hidden md:flex items-center justify-center lg:left-[18%] lg:right-[38%]"
      >
        <div className="relative h-[520px] w-[360px]">
          {/* Outer portal aura */}
          <div
            className="absolute inset-0 rounded-full blur-[65px] opacity-75"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(250,204,21,0.5) 0%, rgba(239,68,68,0.38) 45%, transparent 75%)',
            }}
          />

          <svg
            viewBox="0 0 360 520"
            className="relative h-full w-full drop-shadow-[0_0_45px_rgba(245,158,11,0.35)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="portalGlow" x1="180" y1="55" x2="180" y2="415" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="32%" stopColor="#FACC15" />
                <stop offset="68%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
              <linearGradient id="portalInner" x1="180" y1="65" x2="180" y2="395" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="28%" stopColor="#FDE047" />
                <stop offset="65%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#B91C1C" />
              </linearGradient>
              <linearGradient id="stepLight" x1="180" y1="390" x2="180" y2="490" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#DC2626" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#080822" stopOpacity="0" />
              </linearGradient>
              <pattern id="portalPixelGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                <rect width="2" height="2" fill="#050614" fillOpacity="0.22" />
              </pattern>
            </defs>

            {/* Outer doorway frame */}
            <rect
              x="92"
              y="52"
              width="176"
              height="350"
              rx="4"
              fill="url(#portalGlow)"
              opacity="0.32"
            />
            {/* Inner radiant doorway */}
            <rect
              x="108"
              y="66"
              width="144"
              height="332"
              rx="2"
              fill="url(#portalInner)"
            />
            {/* Pixelated texture overlay inside portal */}
            <rect
              x="108"
              y="66"
              width="144"
              height="332"
              fill="url(#portalPixelGrid)"
            />

            {/* Perspective illuminated steps */}
            <polygon points="108,398 252,398 268,414 92,414" fill="#FBBF24" fillOpacity="0.8" />
            <polygon points="92,414 268,414 286,434 74,434" fill="#EA580C" fillOpacity="0.65" />
            <polygon points="74,434 286,434 306,458 54,458" fill="#DC2626" fillOpacity="0.45" />
            <polygon points="54,458 306,458 330,490 30,490" fill="url(#stepLight)" />

            {/* Dark silhouette figure standing on threshold facing the light */}
            <g fill="#060714">
              {/* Head */}
              <circle cx="180" cy="244" r="13" />
              {/* Shoulders & coat/torso */}
              <path d="M156 268 C156 259 204 259 204 268 L210 342 L195 344 L192 398 L182 398 L180 348 L178 398 L168 398 L165 344 L150 342 Z" />
              {/* Subtle ground shadow */}
              <ellipse cx="180" cy="402" rx="34" ry="6" fill="#050614" fillOpacity="0.7" />
            </g>
          </svg>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          {/* Left: 3-square pixel staircase logo + LeadEngine [AI] */}
          <a
            href="#"
            className="group inline-flex items-center gap-3 focus:outline-none"
          >
            <div
              aria-hidden="true"
              className="grid h-7 w-7 grid-cols-2 grid-rows-2 gap-1"
            >
              <span className="col-start-2 row-start-1 rounded-[2px] bg-[#F6F35C] shadow-[0_0_10px_rgba(246,243,92,0.55)] transition group-hover:scale-105" />
              <span className="col-start-1 row-start-2 rounded-[2px] bg-white/95" />
              <span className="col-start-2 row-start-2 rounded-[2px] bg-[#F6F35C]/90" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white sm:text-xl">
              LeadEngine
              <sup className="ml-1 text-[10px] font-bold tracking-wider text-[#F6F35C]">
                [AI]
              </sup>
            </span>
          </a>

          {/* Right: TRY IT FREE pill + circular lavender-white menu button */}
          <div className="relative flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleScrollToExplorer}
              className="rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-[#F6F35C]/60 hover:bg-white/[0.12] hover:text-[#F6F35C]"
            >
              TRY IT FREE
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE9FE] text-[#0B0A2A] shadow-[0_0_20px_rgba(237,233,254,0.35)] transition hover:scale-105 hover:bg-white"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Glassmorphic Quick-Nav Dropdown */}
            {menuOpen && (
              <div className="glass-panel absolute right-0 top-12 z-30 w-64 rounded-2xl p-2 shadow-2xl">
                <button
                  type="button"
                  onClick={handleScrollToExplorer}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-100 transition hover:bg-white/10"
                >
                  <Globe2 className="h-4 w-4 text-sky-400" />
                  <div>
                    <p className="font-semibold">3D Spatial Globe Explorer</p>
                    <p className="text-[10px] text-slate-400">
                      Orbit global cities &amp; beacons
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleScrollToExplorer}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-100 transition hover:bg-white/10"
                >
                  <Layers className="h-4 w-4 text-[#F6F35C]" />
                  <div>
                    <p className="font-semibold">Sector Glass Intelligence</p>
                    <p className="text-[10px] text-slate-400">
                      8 verticals with live scoring
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleScrollToExplorer}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-100 transition hover:bg-white/10"
                >
                  <Compass className="h-4 w-4 text-emerald-400" />
                  <div>
                    <p className="font-semibold">AI Pitch &amp; CSV Export</p>
                    <p className="text-[10px] text-slate-400">
                      Instant tailored outreach
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Mid-left editorial copy */}
          <div className="lg:col-span-5 lg:pr-6">
            <p className="max-w-sm text-sm leading-relaxed text-slate-200/90 sm:text-base">
              An intelligent CRM &amp; lead engine to capture global leads,
              automate follow-ups, understand sectors, and close deals
              faster—all in one platform.
            </p>
          </div>

          {/* Right-side large stacked uppercase display headline + floating CTA card */}
          <div className="relative lg:col-span-7 lg:text-right">
            <h1 className="select-none font-extrabold uppercase leading-[0.88] tracking-tighter text-5xl sm:text-7xl xl:text-[5.5rem]">
              <span className="block text-[#F6F35C] drop-shadow-[0_0_32px_rgba(246,243,92,0.22)]">
                AI AGENTS
              </span>
              <span className="block text-white">FROM</span>
              <span className="block text-white">SIGNAL TO</span>
              <span className="block text-white">SALE</span>
            </h1>

            {/* Floating Glassmorphism Square CTA Card overlapping bottom-right of SALE */}
            <div className="mt-6 flex lg:mt-0 lg:justify-end">
              <button
                type="button"
                onClick={handleScrollToExplorer}
                className="group relative flex h-32 w-32 flex-col justify-between rounded-2xl border border-[#F6F35C]/45 p-3.5 text-left shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-xl transition duration-200 hover:-translate-y-1 hover:border-[#F6F35C] hover:shadow-[0_0_36px_rgba(246,243,92,0.32)] lg:-mt-12 lg:mr-2"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(246,243,92,0.24) 0%, rgba(255,255,255,0.08) 45%, rgba(11,10,42,0.78) 100%)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[#F6F35C] transition group-hover:bg-[#F6F35C] group-hover:text-[#050614]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <span className="text-xs font-bold uppercase leading-tight tracking-wider text-white">
                  START
                  <br />
                  WITH AI
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hero Strip (3 Columns) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-6 border-t border-white/10 pt-6 md:grid-cols-3">
          {/* Left: 24/7 */}
          <div>
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              24/7
            </p>
            <p className="mt-1 text-xs text-slate-300/85 sm:text-sm">
              AI Agents working around the clock
            </p>
          </div>

          {/* Center: Dark Frosted Glass Card "AI Sales Assistant" + 3x3 cluster */}
          <div className="glass-panel flex items-center justify-between gap-4 rounded-2xl p-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white">
                AI Sales Assistant
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300/85">
                Get instant insights, generate follow-up messages, summarize
                calls, and receive next-best-action recommendations.
              </p>
            </div>

            {/* 3x3 cluster of small rounded glass tiles with glowing blue center brand icon */}
            <div
              aria-hidden="true"
              className="grid shrink-0 grid-cols-3 gap-1.5"
            >
              {Array.from({ length: 9 }).map((_, idx) => {
                const isCenter = idx === 4;
                return (
                  <div
                    key={idx}
                    className={
                      isCenter
                        ? 'flex h-6 w-6 items-center justify-center rounded-md border border-sky-300/70 bg-sky-500/85 text-white shadow-[0_0_16px_rgba(56,189,248,0.75)]'
                        : 'h-6 w-6 rounded-md border border-white/15 bg-white/[0.06] backdrop-blur-md'
                    }
                  >
                    {isCenter && <Sparkles className="h-3.5 w-3.5" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: 10K+ */}
          <div className="md:text-right">
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              10K+
            </p>
            <p className="mt-1 text-xs text-slate-300/85 sm:text-sm">
              Teams using AI to work smarter
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
