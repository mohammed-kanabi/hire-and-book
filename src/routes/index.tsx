import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  CalendarCheck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Star,
  Music,
  Camera,
  UtensilsCrossed,
  Cake,
  Flower2,
  PartyPopper,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import { DancingCrew } from "@/components/home/DancingCrew";
import { DJ } from "@/components/home/DJ";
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

  // Runtime overlap detection: if the dancer's bounding box collides with
  // DJ or newlyweds at any viewport width, shrink the dancer scale to recover space.
  const djRef = useRef<HTMLDivElement>(null);
  const dancerRef = useRef<HTMLDivElement>(null);
  const newlywedsRef = useRef<HTMLDivElement>(null);
  const [dancerScale, setDancerScale] = useState(1.15);

  useEffect(() => {
    if (reduce) return;
    const dj = djRef.current;
    const dancer = dancerRef.current;
    const nw = newlywedsRef.current;
    if (!dj || !dancer || !nw) return;

    let raf = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    // Tuned to minimize jitter during fast resizing:
    // - Longer debounce so we only react after the user pauses dragging.
    // - Hysteresis: shrink as soon as we collide, but require a much larger
    //   gap before growing back. This prevents flip-flop near the boundary.
    // - Smaller grow step than shrink step keeps recovery gentle.
    const DEBOUNCE_MS = 220;
    const EASE_STEP_SHRINK = 0.05;
    const EASE_STEP_GROW = 0.02;
    const COLLISION_TOLERANCE = 2; // px — ignore sub-pixel rounding noise
    const GROW_GAP_THRESHOLD = 56; // px — must clear this on BOTH sides to grow
    const MIN_DELTA = 0.015; // skip updates smaller than this to avoid re-render churn

    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const a = dj.getBoundingClientRect();
        const b = dancer.getBoundingClientRect();
        const c = nw.getBoundingClientRect();
        const overlapsLeft = b.left < a.right - COLLISION_TOLERANCE;
        const overlapsRight = b.right > c.left + COLLISION_TOLERANCE;
        if (overlapsLeft || overlapsRight) {
          setDancerScale((s) => {
            const next = Math.max(0.6, +(s - EASE_STEP_SHRINK).toFixed(3));
            return Math.abs(next - s) < MIN_DELTA ? s : next;
          });
        } else if (b.width > 0) {
          // Only grow when both sides have ample clearance (hysteresis).
          const gapLeft = b.left - a.right;
          const gapRight = c.left - b.right;
          if (gapLeft > GROW_GAP_THRESHOLD && gapRight > GROW_GAP_THRESHOLD) {
            setDancerScale((s) => {
              const next = Math.min(1.15, +(s + EASE_STEP_GROW).toFixed(3));
              return Math.abs(next - s) < MIN_DELTA ? s : next;
            });
          }
        }
      });
    };

    const debouncedCheck = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(check, DEBOUNCE_MS);
    };

    const ro = new ResizeObserver(debouncedCheck);
    ro.observe(dj);
    ro.observe(dancer);
    ro.observe(nw);
    window.addEventListener("resize", debouncedCheck);
    check();
    return () => {
      cancelAnimationFrame(raf);
      if (debounceTimer) clearTimeout(debounceTimer);
      ro.disconnect();
      window.removeEventListener("resize", debouncedCheck);
    };
  }, [reduce]);

  const fadeUp = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: { opacity: 1, y: 0 },
  };

  const categories = [
    { icon: Camera, label: "Photographers", count: "320+" },
    { icon: UtensilsCrossed, label: "Catering", count: "180+" },
    { icon: Music, label: "DJs & Bands", count: "210+" },
    { icon: Cake, label: "Bakeries", count: "95+" },
    { icon: Flower2, label: "Florists", count: "140+" },
    { icon: PartyPopper, label: "Venues", count: "260+" },
  ];

  const stats = [
    { value: "2k+", label: "Trusted vendors" },
    { value: "15k", label: "Events planned" },
    { value: "4.9", label: "Average rating" },
    { value: "24h", label: "Avg. reply time" },
  ];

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
      <section className="relative overflow-hidden py-20 lg:py-28 mx-2 sm:mx-4 my-4 rounded-[2rem] border-2 border-amber-300/70 bg-gradient-to-b from-rose-50/40 via-white to-amber-50/40 shadow-[0_0_0_1px_rgba(217,119,6,0.25)_inset,0_20px_60px_-30px_rgba(190,24,93,0.35)]">
        {/* Wedding-hall ornamental border */}
        <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-amber-400/50" />
        <div aria-hidden className="pointer-events-none absolute inset-5 rounded-[1.25rem] border border-dashed border-rose-300/60" />

        {/* Corner flourishes */}
        {([
          "top-2 left-2 rotate-0",
          "top-2 right-2 rotate-90",
          "bottom-2 right-2 rotate-180",
          "bottom-2 left-2 -rotate-90",
        ] as const).map((pos) => (
          <svg
            key={pos}
            aria-hidden
            viewBox="0 0 60 60"
            className={`pointer-events-none absolute h-12 w-12 sm:h-16 sm:w-16 text-amber-500 ${pos}`}
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M4 4 Q 30 4 30 30" />
              <path d="M4 4 Q 4 30 30 30" />
              <path d="M10 10 Q 22 10 22 22" opacity="0.7" />
              <circle cx="30" cy="30" r="2.5" fill="currentColor" />
              <path d="M14 6 q 4 2 6 6" opacity="0.6" />
              <path d="M6 14 q 2 4 6 6" opacity="0.6" />
            </g>
            <g fill="currentColor" opacity="0.85">
              <circle cx="20" cy="4" r="1.2" />
              <circle cx="4" cy="20" r="1.2" />
              <circle cx="26" cy="14" r="1" />
              <circle cx="14" cy="26" r="1" />
            </g>
          </svg>
        ))}

        {/* Top floral garland */}
        <svg
          aria-hidden
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-16 right-16 top-3 h-6 text-rose-400/80"
        >
          <path d="M0 20 Q 100 0 200 20 T 400 20" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <g fill="currentColor">
            {[40, 100, 160, 200, 240, 300, 360].map((x, i) => (
              <g key={i} transform={`translate(${x} ${i % 2 === 0 ? 14 : 22})`}>
                <circle r="2.4" />
                <circle cx="4" cy="-2" r="1.4" opacity="0.7" />
                <circle cx="-4" cy="-2" r="1.4" opacity="0.7" />
                <circle cx="0" cy="4" r="1.4" opacity="0.7" />
              </g>
            ))}
          </g>
        </svg>
        {/* Bottom floral garland */}
        <svg
          aria-hidden
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-16 right-16 bottom-3 h-6 rotate-180 text-rose-400/80"
        >
          <path d="M0 20 Q 100 0 200 20 T 400 20" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <g fill="currentColor">
            {[40, 100, 160, 200, 240, 300, 360].map((x, i) => (
              <g key={i} transform={`translate(${x} ${i % 2 === 0 ? 14 : 22})`}>
                <circle r="2.4" />
                <circle cx="4" cy="-2" r="1.4" opacity="0.7" />
                <circle cx="-4" cy="-2" r="1.4" opacity="0.7" />
                <circle cx="0" cy="4" r="1.4" opacity="0.7" />
              </g>
            ))}
          </g>
        </svg>

        {/* Animated background blobs */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-32 -start-24 h-96 w-96 rounded-full bg-gradient-brand opacity-25 blur-3xl"
          animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -end-24 h-[28rem] w-[28rem] rounded-full bg-gradient-brand-soft opacity-70 blur-3xl"
          animate={reduce ? undefined : { x: [0, -30, 0], y: [0, -25, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Grid backdrop */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.05)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        {/* Background dancing groups */}
        <DancingCrew reduce={!!reduce} variant="background" />

        <div className="relative flex flex-col items-center text-center">
          <motion.div
            className="mx-auto max-w-3xl"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          >
            <motion.span
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              New · 2,000+ verified vendors live
            </motion.span>

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
            >
              Plan moments that{" "}
              <span className="relative inline-block">
                <span className="text-gradient-brand">feel unforgettable</span>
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
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-6 mx-auto max-w-xl text-lg text-slate-500 sm:text-xl"
            >
              {t("tagline_full")}
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-8 flex flex-wrap justify-center gap-3"
            >
              <Link
                to="/vendors"
                className="group inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <Search className="h-4 w-4" /> Explore vendors
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-card"
              >
                Become a vendor
              </Link>
            </motion.div>

          </motion.div>
        </div>

        {/* Dancing band blended into hero background — hidden when reduced motion is preferred */}
        {!reduce && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-48 opacity-70"
          >
            {/* Flex row keeps each figure in its own column so they cannot overlap at any viewport width */}
            <div className="flex h-full w-full items-end justify-between gap-2 px-2 sm:px-4">
              {/* DJ on the left */}
              <div
                ref={djRef}
                className="relative h-full w-1/3 max-w-[32%] flex-shrink-0"
                style={{ transform: "scale(0.42)", transformOrigin: "bottom left" }}
              >
                <DJ reduce={!!reduce} />
              </div>
              {/* Dancers in the center */}
              <div
                ref={dancerRef}
                className="relative h-full w-1/3 max-w-[32%] flex-shrink-0 flex items-end justify-center"
                style={{
                  transform: `scale(${dancerScale})`,
                  transformOrigin: "bottom center",
                  transition: reduce ? "none" : "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <DancingCrew reduce={!!reduce} variant="main" />
              </div>
              {/* Newlyweds on the right */}
              <div
                ref={newlywedsRef}
                className="relative h-full w-1/3 max-w-[32%] flex-shrink-0 flex items-end justify-end"
                style={{ transform: "scale(0.42)", transformOrigin: "bottom right" }}
              >
                <Newlyweds reduce={!!reduce} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===== STATS ===== */}
      <section className="relative py-10">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="text-center"
            >
              <p className="text-3xl font-bold text-gradient-brand">{s.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 max-w-2xl"
        >
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Every vendor your event needs
          </h2>
          <p className="mt-3 text-slate-500">
            Hand-picked categories, verified portfolios, transparent pricing.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <div className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-gradient-brand-soft opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative flex items-start justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-card">
                  <c.icon className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-slate-400">{c.count}</span>
              </div>
              <p className="relative mt-5 text-lg font-semibold text-slate-900">{c.label}</p>
              <Link
                to="/vendors"
                className="relative mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary transition-all group-hover:gap-2"
              >
                Browse <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-20">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
        >
          From idea to celebration in 3 steps
        </motion.h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { i: Search, t: "Discover", d: "Search and filter vendors by category, price, and rating." },
            { i: CalendarCheck, t: "Book", d: "Chat directly, agree on details, and lock your date." },
            { i: ShieldCheck, t: "Celebrate", d: "Pay securely and enjoy a verified, reviewed experience." },
          ].map((s, i) => (
            <motion.div
              key={s.t}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="absolute end-5 top-5 text-5xl font-bold text-slate-100">
                0{i + 1}
              </span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand-soft text-primary">
                <s.i className="h-6 w-6" />
              </span>
              <p className="mt-5 text-xl font-semibold text-slate-900">{s.t}</p>
              <p className="mt-2 text-sm text-slate-500">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-20">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
        >
          Loved by hosts everywhere
        </motion.h2>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((q, i) => (
            <motion.figure
              key={q.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-slate-700">"{q.quote}"</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand font-semibold text-white">
                  {q.name[0]}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{q.name}</p>
                  <p className="text-xs text-slate-500">{q.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-brand p-10 text-center shadow-card-hover sm:p-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px),radial-gradient(circle_at_80%_60%,white_1px,transparent_1px)] [background-size:40px_40px]"
          />
          <div className="relative">
            <h2 className="text-3xl font-bold text-white sm:text-5xl">
              Your event deserves the best
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/90">
              Join thousands planning weddings, birthdays, and corporate events the easy way.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/vendors"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
              >
                List your services
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </AppShell>
  );
}
