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
      <section className="grid grid-cols-2 gap-8 border-y border-slate-200 py-12 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="text-center md:text-left"
          >
            <p className="font-display text-4xl font-bold text-slate-900">{s.value}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              {s.label}
            </p>
          </motion.div>
        ))}
      </section>

      {/* ===== CATEGORIES — bento cards ===== */}
      <section className="py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div className="max-w-md">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore by Category
            </h2>
            <p className="mt-4 text-lg text-slate-500">
              Hand-picked professionals for every type of celebration.
            </p>
          </div>
          <Link
            to="/vendors"
            className="group hidden items-center gap-2 font-semibold text-primary transition-colors hover:text-[var(--primary-hover)] md:flex"
          >
            Browse all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => {
            const accents = [
              { tint: "bg-indigo-50", text: "text-indigo-600", hoverBg: "group-hover:bg-indigo-600" },
              { tint: "bg-pink-50", text: "text-pink-600", hoverBg: "group-hover:bg-pink-600" },
              { tint: "bg-blue-50", text: "text-blue-600", hoverBg: "group-hover:bg-blue-600" },
              { tint: "bg-amber-50", text: "text-amber-600", hoverBg: "group-hover:bg-amber-600" },
              { tint: "bg-emerald-50", text: "text-emerald-600", hoverBg: "group-hover:bg-emerald-600" },
              { tint: "bg-violet-50", text: "text-violet-600", hoverBg: "group-hover:bg-violet-600" },
            ];
            const a = accents[i % accents.length];
            return (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                <Link
                  to="/vendors"
                  className="group relative block overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/5"
                >
                  <div
                    className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl ${a.tint} ${a.text} transition-colors ${a.hoverBg} group-hover:text-white`}
                  >
                    <c.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-1 text-xl font-bold text-slate-900">{c.label}</h3>
                  <p className="text-slate-500">{c.count} verified vendors</p>
                  <div className="absolute bottom-8 right-8 opacity-0 transition-opacity group-hover:opacity-100">
                    <ArrowRight className={`h-5 w-5 ${a.text}`} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ===== HOW IT WORKS — dark feature block ===== */}
      <section className="py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-10 text-white sm:p-16 lg:p-20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-pink-500/10 blur-3xl"
          />
          <div className="relative">
            <div className="mb-14 text-center">
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">Booking made simple</h2>
              <p className="mx-auto max-w-lg text-slate-400">
                Three easy steps to secure the best talent for your event.
              </p>
            </div>
            <div className="grid gap-12 md:grid-cols-3">
              {[
                { i: Search, t: "Discover", d: "Browse thousands of portfolios and verified reviews." },
                { i: CalendarCheck, t: "Book", d: "Secure your date with transparent pricing and contracts." },
                { i: ShieldCheck, t: "Celebrate", d: "Relax knowing your event is in professional hands." },
              ].map((s, i) => (
                <motion.div
                  key={s.t}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xl font-bold backdrop-blur-md">
                    {i + 1}
                  </div>
                  <h4 className="mb-2 text-xl font-bold">{s.t}</h4>
                  <p className="text-slate-400">{s.d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What our hosts say
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((q, i) => (
            <motion.figure
              key={q.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-2xl border border-slate-200 bg-white p-8"
            >
              <div className="mb-4 flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mb-6 italic text-slate-700">"{q.quote}"</blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand text-sm font-semibold text-white">
                  {q.name[0]}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{q.name}</p>
                  <p className="text-xs text-slate-500">{q.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ===== CTA — indigo gradient ===== */}
      <section className="py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-indigo-800 p-10 text-center text-white sm:p-16 lg:p-20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px),radial-gradient(circle_at_80%_60%,white_1px,transparent_1px)] [background-size:40px_40px]"
          />
          <div className="relative">
            <h2 className="text-4xl font-bold sm:text-5xl">Your event deserves the best.</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-indigo-100">
              Join thousands of happy hosts and book your dream team today.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link
                to="/vendors"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-bold text-indigo-600 shadow-xl shadow-indigo-900/20 transition-all hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                Start Planning
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-8 py-4 text-base font-bold text-white transition-all hover:bg-white/10"
              >
                Become a Vendor
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </AppShell>
  );
}
