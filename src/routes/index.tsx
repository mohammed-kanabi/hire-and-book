import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  Sparkles,
  ArrowRight,
  Star,
  ShieldCheck,
  Heart,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import Stack from "@/components/home/Stack";
import { Newlyweds } from "@/components/home/Newlyweds";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evently — Vendor marketplace & bookings" },
      { name: "description", content: "Browse trusted vendors and book in minutes." },
      { property: "og:title", content: "Evently — Vendor marketplace & bookings" },
      { property: "og:description", content: "Browse trusted vendors and book in minutes." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslate("common");
  const reduce = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: { opacity: 1, y: 0 },
  };

  const testimonials = [
    {
      name: "Lana M.",
      role: "Bride, June 2026",
      quote:
        "Booked our photographer, florist and DJ in one afternoon. The reviews were spot on — our day was magical.",
    },
    {
      name: "Omar K.",
      role: "Corporate planner",
      quote:
        "Evently took the chaos out of vendor sourcing. Transparent pricing, real portfolios, and instant chat.",
    },
    {
      name: "Sara A.",
      role: "Birthday host",
      quote:
        "From bakery to balloons — every vendor was vetted. It actually felt like a celebration, not a project.",
    },
  ];

  return (
    <AppShell>
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden py-12 sm:py-14 lg:py-16">
        {/* === Modern wedding hall === */}
        {/* Warm ivory atmosphere */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 60% at 50% 0%, #fff7ed 0%, #fdf4ff 45%, #faf5ff 100%)",
          }}
        />

        {/* Soft uplighting — warm gold + blush */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[10%] h-[42rem] w-[42rem] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(251,191,36,0.75) 0%, rgba(244,114,182,0.35) 45%, transparent 70%)" }}
          animate={reduce ? undefined : { opacity: [0.85, 1, 0.85], scale: [1, 1.06, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 bottom-0 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-90"
          style={{ background: "radial-gradient(circle, rgba(244,114,182,0.65) 0%, transparent 65%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 bottom-0 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-90"
          style={{ background: "radial-gradient(circle, rgba(167,139,250,0.65) 0%, transparent 65%)" }}
        />
        {/* Bold spotlight beam on the aisle */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-full w-[55%] -translate-x-1/2"
          style={{
            clipPath: "polygon(45% 0, 55% 0, 95% 100%, 5% 100%)",
            background:
              "linear-gradient(to bottom, rgba(253,224,71,0.55) 0%, rgba(251,191,36,0.30) 40%, rgba(244,114,182,0.18) 100%)",
            filter: "blur(8px)",
          }}
        />

        {/* Cathedral arches — modern thin lines */}
        <svg
          aria-hidden
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[92%] w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="archGlass" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#fef3c7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="archStroke" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#e9d5ff" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          {/* Far arches */}
          <path d="M40 600V300C40 245 85 200 140 200V600Z" fill="url(#archGlass)" stroke="url(#archStroke)" strokeWidth="1" />
          <path d="M1160 600V300C1160 245 1115 200 1060 200V600Z" fill="url(#archGlass)" stroke="url(#archStroke)" strokeWidth="1" />
          {/* Mid arches */}
          <path d="M210 600V260C210 195 265 140 330 140V600Z" fill="url(#archGlass)" stroke="url(#archStroke)" strokeWidth="1.2" />
          <path d="M990 600V260C990 195 935 140 870 140V600Z" fill="url(#archGlass)" stroke="url(#archStroke)" strokeWidth="1.2" />
          {/* Hero central arch */}
          <path d="M420 600V210C420 110 500 30 600 30C700 30 780 110 780 210V600Z" fill="url(#archGlass)" stroke="url(#archStroke)" strokeWidth="1.6" />
          {/* Inner detail line */}
          <path d="M450 600V220C450 130 517 60 600 60C683 60 750 130 750 220V600Z" stroke="url(#archStroke)" strokeWidth="0.6" opacity="0.5" />
        </svg>

        {/* Modern minimal chandelier */}
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
          <svg aria-hidden viewBox="0 0 240 160" className="w-[260px] sm:w-[320px]" fill="none">
            <defs>
              <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff8e1" stopOpacity="1" />
                <stop offset="60%" stopColor="#fde68a" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Suspension cord */}
            <line x1="120" y1="0" x2="120" y2="30" stroke="#cbd5e1" strokeWidth="0.6" />
            {/* Concentric rings (modern) */}
            <ellipse cx="120" cy="60" rx="90" ry="10" stroke="#e2cfa3" strokeWidth="0.8" />
            <ellipse cx="120" cy="85" rx="65" ry="7" stroke="#e2cfa3" strokeWidth="0.8" />
            <ellipse cx="120" cy="105" rx="40" ry="5" stroke="#e2cfa3" strokeWidth="0.8" />
            {/* Hanging bulbs */}
            {[
              [30,60],[60,60],[90,60],[120,60],[150,60],[180,60],[210,60],
              [60,85],[90,85],[120,85],[150,85],[180,85],
              [95,105],[120,105],[145,105],
              [120,125],
            ].map(([x,y],i)=>(
              <g key={i}>
                <circle cx={x} cy={y+8} r="8" fill="url(#bulbGlow)" />
                <circle cx={x} cy={y+8} r="1.8" fill="#fff8e1" />
                <line x1={x} y1={y} x2={x} y2={y+6} stroke="#cbd5e1" strokeWidth="0.4" />
              </g>
            ))}
          </svg>
        </div>

        {/* Twinkling string lights across the ceiling */}
        {!reduce && (
          <div aria-hidden className="pointer-events-none absolute inset-x-8 top-6 flex justify-between">
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_12px_3px_rgba(253,224,71,0.7)]"
                style={{ marginTop: `${(i % 4) * 6}px` }}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.18 }}
              />
            ))}
          </div>
        )}

        {/* Marble floor — perspective dots */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-50 [mask-image:linear-gradient(to_top,black_20%,transparent_95%)]"
          style={{
            backgroundImage: "radial-gradient(circle, #d6d3d1 1px, transparent 1.4px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Red-carpet aisle running toward the altar */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 bottom-0 h-[55%] w-[70%] -translate-x-1/2"
          style={{
            clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)",
            background:
              "linear-gradient(to top, rgba(244,114,182,0.18) 0%, rgba(251,191,36,0.10) 60%, transparent 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 bottom-0 h-[55%] w-[70%] -translate-x-1/2 border-x border-amber-200/40"
          style={{ clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)" }}
        />

        {/* Bottom haze to blend into page */}
        {/* Banquet tables — reception layout in perspective */}
        <svg
          aria-hidden
          viewBox="0 0 1200 400"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-12 h-[55%] w-full"
          fill="none"
        >
          <defs>
            <radialGradient id="tableTop" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="70%" stopColor="#fef3c7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#e7d3a3" stopOpacity="0.7" />
            </radialGradient>
            <radialGradient id="centerpiece" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="1" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>
          {[
            // back row (smaller, further away)
            { cx: 220, cy: 110, rx: 38, ry: 11, chairs: 6 },
            { cx: 980, cy: 110, rx: 38, ry: 11, chairs: 6 },
            // middle row
            { cx: 140, cy: 210, rx: 54, ry: 16, chairs: 7 },
            { cx: 1060, cy: 210, rx: 54, ry: 16, chairs: 7 },
            // front row (largest, closer)
            { cx: 90, cy: 340, rx: 72, ry: 22, chairs: 8 },
            { cx: 1110, cy: 340, rx: 72, ry: 22, chairs: 8 },
          ].map((t, i) => (
            <g key={i}>
              {/* Chairs around the table */}
              {Array.from({ length: t.chairs }).map((_, c) => {
                const angle = (c / t.chairs) * Math.PI * 2;
                const x = t.cx + Math.cos(angle) * (t.rx + 8);
                const y = t.cy + Math.sin(angle) * (t.ry + 4);
                return (
                  <rect
                    key={c}
                    x={x - 4}
                    y={y - 4}
                    width="8"
                    height="8"
                    rx="1.5"
                    fill="#a78bfa"
                    opacity="0.55"
                  />
                );
              })}
              {/* Tablecloth drape (under) */}
              <ellipse cx={t.cx} cy={t.cy + t.ry * 0.5} rx={t.rx} ry={t.ry} fill="#ffffff" opacity="0.4" />
              {/* Table top */}
              <ellipse cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} fill="url(#tableTop)" stroke="#e9d5af" strokeWidth="0.8" />
              {/* Centerpiece glow */}
              <circle cx={t.cx} cy={t.cy} r={t.rx * 0.28} fill="url(#centerpiece)" />
              {/* Candle */}
              <rect x={t.cx - 1} y={t.cy - 6} width="2" height="6" fill="#fef3c7" />
              <circle cx={t.cx} cy={t.cy - 7} r="1.4" fill="#fbbf24" />
            </g>
          ))}
        </svg>

        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/60 to-transparent" />

        <div className="relative flex flex-col items-center text-center px-4">
          <motion.div
            className="mx-auto max-w-2xl"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          >
            <motion.span
              variants={fadeUp}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#C9A04E]"
            >
              <span className="h-px w-6 bg-[#C9A04E]/60" />
              Vendor marketplace
              <span className="h-px w-6 bg-[#C9A04E]/60" />
            </motion.span>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-2 text-[2rem] font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl lg:text-6xl text-balance leading-[1.05]"
            >
              <span className="block">Plan moments that</span>
              <span
                className="relative mt-2 inline-block italic font-medium text-gradient-brand"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                feel unforgettable
                <motion.svg
                  aria-hidden
                  viewBox="0 0 300 14"
                  className="absolute -bottom-2 start-0 h-3 w-full"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
                >
                  <motion.path
                    d="M5 9 Q 150 -2 295 9"
                    fill="none"
                    stroke="url(#u)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="u" x1="0" x2="1">
                      <stop offset="0%" stopColor="#6B2D5C" />
                      <stop offset="100%" stopColor="#C9A04E" />
                    </linearGradient>
                  </defs>
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-6 mx-auto max-w-lg text-sm text-slate-500 sm:text-base text-balance leading-relaxed"
            >
              {t("tagline_full")}
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <Link
                to="/vendors"
                className="group inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <Search className="h-4 w-4" /> Explore vendors
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-card"
              >
                Become a vendor
              </Link>
            </motion.div>

          </motion.div>
        </div>

        {/* Newlyweds animation — centered on the bottom aisle band */}
        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center translate-x-12"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div style={{ transform: "scale(0.5)", transformOrigin: "bottom center" }}>
              <Newlyweds reduce={!!reduce} />
            </div>
          </motion.div>
        )}
      </section>

      {/* ===== CATEGORIES — bento with imagery ===== */}
      <section className="pt-24 selection:bg-indigo-100">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 flex flex-col items-center text-center"
        >
          <h2 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Find your perfect team
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Explore our curated collection of verified industry professionals ready to make your vision a reality.
          </p>
        </motion.div>

        {(() => {
          const tiles: Array<{
            label: string;
            sub: string;
            img: string;
            span: string;
            variant?: "featured" | "wide" | "default";
          }> = [
            {
              label: "Photographers",
              sub: "124 Verified Pros",
              img: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=800",
              span: "h-72",
            },
            {
              label: "Stunning Venues",
              sub: "From historic estates to modern lofts.",
              img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1200",
              span: "md:col-span-2 md:row-span-2 min-h-[576px] md:min-h-0",
              variant: "featured",
            },
            {
              label: "DJs & Music",
              sub: "89 Verified Pros",
              img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800",
              span: "h-72",
            },
            {
              label: "Caterers",
              sub: "56 Verified Pros",
              img: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800",
              span: "lg:col-span-2 h-80",
            },
            {
              label: "Florists",
              sub: "42 Verified Pros",
              img: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=800",
              span: "lg:col-span-2 h-80",
            },
            {
              label: "Wedding Planners",
              sub: "The masterminds behind every seamless celebration.",
              img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200",
              span: "md:col-span-2 h-72",
              variant: "wide",
            },
          ];
          return (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {tiles.map((c, i) => (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className={c.span}
                >
                  <Link
                    to="/vendors"
                    className="group relative block h-full w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${c.img})` }}
                    />
                    {c.variant === "wide" ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-center px-10 text-white">
                          <p className="text-2xl font-bold">{c.label}</p>
                          <p className="max-w-xs text-white/80">{c.sub}</p>
                          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-indigo-300">
                            <span>View all planners</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent mx-0" />
                        <div className="absolute bottom-6 left-6 text-white">
                          {c.variant === "featured" && (
                            <span className="mb-3 inline-block rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                              Most Popular
                            </span>
                          )}
                          <p
                            className={`font-semibold ${
                              c.variant === "featured" ? "text-3xl font-bold" : "text-xl"
                            }`}
                          >
                            {c.label}
                          </p>
                          <p
                            className={`text-white/80 ${
                              c.variant === "featured" ? "text-lg" : "text-sm"
                            }`}
                          >
                            {c.sub}
                          </p>
                        </div>
                      </>
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>
          );
        })()}
      </section>

      {/* ===== HOW IT WORKS — editorial step numbers ===== */}
      <section className="py-32">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Explore & Shortlist",
              d: "Browse through thousands of verified vendors. Filter by style, price, and availability to find your perfect matches.",
            },
            {
              n: "02",
              t: "Secure Booking",
              d: "Communicate directly through our secure platform. Pay a deposit via our escrow system to guarantee your date.",
            },
            {
              n: "03",
              t: "Celebrate Together",
              d: "Enjoy your special day knowing every detail is handled by top-tier professionals vetted by our team.",
            },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="absolute -left-4 -top-10 text-6xl font-bold text-indigo-600/10">
                {s.n}
              </div>
              <div className="relative">
                <h4 className="mb-4 text-xl font-bold text-slate-900">{s.t}</h4>
                <p className="leading-relaxed text-slate-600">{s.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS — soft cards with stars ===== */}
      {/* ===== TRUST / HIGHLIGHTS — bento container ===== */}
      <section className="pb-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-[2.5rem] border border-slate-100 bg-gradient-to-br from-white via-indigo-50/40 to-white p-10 shadow-sm md:p-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl"
          />
          <div className="relative grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                <Sparkles className="h-3.5 w-3.5" /> Why Evently
              </span>
              <h3 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Every vendor, verified. Every booking, protected.
              </h3>
              <p className="mt-4 max-w-md text-slate-600">
                We obsess over the details so you don't have to — from background checks to escrow payments and 24/7 concierge support.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: "Verified Pros",
                  desc: "Every vendor passes a 12-point quality review.",
                },
                {
                  icon: Zap,
                  title: "Instant Booking",
                  desc: "Lock your date in minutes, not weeks.",
                },
                {
                  icon: Heart,
                  title: "Loved by 10k+",
                  desc: "Couples and hosts rate us 4.9 / 5.",
                },
                {
                  icon: Star,
                  title: "Secure Escrow",
                  desc: "Funds released only when you're delighted.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <f.icon className="h-6 w-6 text-indigo-600" />
                  <p className="mt-3 font-semibold text-slate-900">{f.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== FEATURED VENDORS — image strip ===== */}
      <section className="pt-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Editor's picks
            </span>
            <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              This week's standout vendors
            </h3>
          </div>
          <Link
            to="/vendors"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-indigo-600"
          >
            See all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Aurora Studio",
              tag: "Photography · Berlin",
              price: "from $1,200",
              img: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=900",
            },
            {
              name: "Maison Floret",
              tag: "Florals · Paris",
              price: "from $480",
              img: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&q=80&w=900",
            },
            {
              name: "Beat Society",
              tag: "DJ Collective · NYC",
              price: "from $900",
              img: "https://images.unsplash.com/photo-1493676304819-0d7a8d026dcf?auto=format&fit=crop&q=80&w=900",
            },
          ].map((v, i) => (
            <motion.div
              key={v.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Link
                to="/vendors"
                className="group block overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-64 overflow-hidden">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${v.img})` }}
                  />
                  <div className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-900 backdrop-blur">
                    {v.price}
                  </div>
                </div>
                <div className="flex items-center justify-between p-6">
                  <div>
                    <p className="font-bold text-slate-900">{v.name}</p>
                    <p className="text-sm text-slate-500">{v.tag}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-indigo-600">
                    <Star className="h-4 w-4 fill-current" />
                    4.9
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== MOMENTS — interactive stack ===== */}
      <section className="pt-24">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Real moments
            </span>
            <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Swipe through celebrations made on Evently.
            </h3>
            <p className="mt-4 max-w-md text-slate-600">
              Drag or tap the top card to flip through real weddings, dinners and parties — each one planned with vendors from our marketplace.
            </p>
            <Link
              to="/vendors"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-indigo-600"
            >
              Start your own <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="flex justify-center"
          >
            <div style={{ width: 320, height: 380 }}>
              <Stack
                randomRotation
                sensitivity={140}
                sendToBackOnClick
                autoplay
                autoplayDelay={3200}
                pauseOnHover
                cards={[
                  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=700",
                  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=700",
                  "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&q=80&w=700",
                  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=700",
                  "https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&q=80&w=700",
                ].map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`moment-${i + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ))}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== TESTIMONIALS — soft cards with stars ===== */}
      <section className="border-y border-slate-100 bg-white py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {testimonials.map((q, i) => (
            <motion.figure
              key={q.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col gap-6 rounded-2xl bg-[#fafbfc] p-8"
            >
              <div className="flex gap-1 text-indigo-600">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <blockquote className="italic leading-relaxed text-slate-800">
                "{q.quote}"
              </blockquote>
              <figcaption className="mt-auto">
                <p className="font-bold text-slate-900">{q.name}</p>
                <p className="text-xs text-slate-500">{q.role}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ===== CTA — dark rounded with radial glow ===== */}
      <section className="mt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto max-w-5xl overflow-hidden rounded-[3rem] bg-slate-900 p-12 text-center md:p-24"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 [background:radial-gradient(circle_at_50%_0%,#4f46e555,transparent)]"
          />
          <div className="relative">
            <h2 className="mb-6 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Ready to bring your dream event to life?
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-300 md:text-xl">
              Join over 10,000 couples who have found their perfect wedding team through our verified marketplace.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/vendors"
                className="inline-block rounded-full bg-indigo-600 px-10 py-5 font-bold text-white transition-all duration-200 hover:scale-105 hover:bg-indigo-500"
              >
                Start Browsing
              </Link>
              <Link
                to="/register"
                className="inline-block rounded-full bg-white/10 px-10 py-5 font-bold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/20"
              >
                Are you a vendor?
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </AppShell>
  );
}
