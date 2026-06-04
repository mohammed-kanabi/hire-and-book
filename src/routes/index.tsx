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
      <section className="relative overflow-hidden py-20 lg:py-28">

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

      {/* ===== STATS — minimal divided row ===== */}
      <section className="relative border-y border-slate-200/70 bg-white/60 backdrop-blur">
        <div className="grid grid-cols-2 divide-slate-200/70 sm:grid-cols-4 sm:divide-x">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="px-6 py-10 text-center"
            >
              <p className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                {s.value}
              </p>
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== CATEGORIES — airy list with hover reveal ===== */}
      <section className="py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
              Categories
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Every vendor your event needs
            </h2>
            <p className="mt-4 max-w-lg text-base text-slate-500">
              Hand-picked categories, verified portfolios, and transparent pricing — all in one place.
            </p>
          </div>
          <Link
            to="/vendors"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-primary"
          >
            Browse all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <div className="divide-y divide-slate-200/80 border-y border-slate-200/80">
          {categories.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.04 }}
            >
              <Link
                to="/vendors"
                className="group flex items-center justify-between gap-6 py-6 transition-colors hover:bg-slate-50/70 sm:py-7"
              >
                <div className="flex items-center gap-5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                      {c.label}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{c.count} verified vendors</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS — connected step rail ===== */}
      <section className="relative py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 max-w-2xl"
        >
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            From idea to celebration in three steps
          </h2>
        </motion.div>

        <div className="relative grid gap-10 md:grid-cols-3">
          {/* dotted connecting line on desktop */}
          <div
            aria-hidden
            className="absolute left-0 right-0 top-6 hidden h-px md:block"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgb(203 213 225) 50%, transparent 50%)",
              backgroundSize: "10px 1px",
            }}
          />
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
              className="relative"
            >
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-primary shadow-sm">
                <s.i className="h-5 w-5" />
              </div>
              <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400">
                Step 0{i + 1}
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {s.t}
              </p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS — featured + supporting quotes ===== */}
      <section className="py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 max-w-2xl"
        >
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Testimonials
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Loved by hosts everywhere
          </h2>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Featured quote */}
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white p-10 lg:col-span-3"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-brand-soft blur-3xl"
            />
            <div className="relative">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-6 font-display text-2xl font-medium leading-snug tracking-tight text-slate-900 sm:text-3xl">
                "{testimonials[0].quote}"
              </blockquote>
            </div>
            <figcaption className="relative mt-10 flex items-center gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-brand font-semibold text-white">
                {testimonials[0].name[0]}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{testimonials[0].name}</p>
                <p className="text-xs text-slate-500">{testimonials[0].role}</p>
              </div>
            </figcaption>
          </motion.figure>

          {/* Supporting quotes */}
          <div className="grid gap-6 lg:col-span-2">
            {testimonials.slice(1).map((q, i) => (
              <motion.figure
                key={q.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star key={k} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                    "{q.quote}"
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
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
        </div>
      </section>

      {/* ===== CTA — quiet card on white ===== */}
      <section className="py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white px-8 py-16 text-center sm:px-16 sm:py-20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-[32rem] rounded-full bg-gradient-brand-soft blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Ready when you are
            </span>
            <h2 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Your event deserves <span className="text-gradient-brand">the best</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-base text-slate-500">
              Join thousands planning weddings, birthdays, and corporate events — the easy way.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                to="/vendors"
                className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800"
              >
                Get started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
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
