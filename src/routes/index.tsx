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
      <section className="relative overflow-hidden py-10 sm:py-16 lg:py-28">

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
        <div className="hidden sm:block">
          <DancingCrew reduce={!!reduce} variant="background" />
        </div>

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
              className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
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
              className="mt-4 sm:mt-6 mx-auto max-w-xl text-base text-slate-500 sm:text-xl"
            >
              {t("tagline_full")}
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-6 sm:mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center"
            >
              <Link
                to="/vendors"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover sm:w-auto"
              >
                <Search className="h-4 w-4" /> Explore vendors
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-card sm:w-auto"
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
            className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 opacity-70 mix-blend-multiply sm:block sm:h-56"
            style={{ transform: "scale(0.6)", transformOrigin: "bottom center" }}
          >
            <DJ reduce={!!reduce} />
            <Newlyweds reduce={!!reduce} />
            <DancingCrew reduce={!!reduce} variant="main" />
          </div>
        )}
      </section>

      {/* ===== STATS ===== */}
      <section className="relative py-6 sm:py-10">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:gap-4 sm:p-6 sm:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="text-center"
            >
              <p className="text-2xl font-bold text-gradient-brand sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-10 sm:py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-10 max-w-2xl"
        >
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Every vendor your event needs
          </h2>
          <p className="mt-2 text-sm text-slate-500 sm:mt-3 sm:text-base">
            Hand-picked categories, verified portfolios, transparent pricing.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover sm:p-6"
            >
              <div className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-gradient-brand-soft opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative flex items-start justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-card sm:h-12 sm:w-12">
                  <c.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <span className="text-xs font-semibold text-slate-400">{c.count}</span>
              </div>
              <p className="relative mt-4 text-base font-semibold text-slate-900 sm:mt-5 sm:text-lg">{c.label}</p>
              <Link
                to="/vendors"
                className="relative mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-all group-hover:gap-2 sm:mt-3 sm:text-sm"
              >
                Browse <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-10 sm:py-16 lg:py-20">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6 text-2xl font-bold tracking-tight text-slate-900 sm:mb-12 sm:text-3xl lg:text-4xl"
        >
          From idea to celebration in 3 steps
        </motion.h2>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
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
              className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover sm:p-7"
            >
              <span className="absolute end-5 top-5 text-5xl font-bold text-slate-100">
                0{i + 1}
              </span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand-soft text-primary">
                <s.i className="h-6 w-6" />
              </span>
              <p className="mt-4 text-lg font-semibold text-slate-900 sm:mt-5 sm:text-xl">{s.t}</p>
              <p className="mt-2 text-sm text-slate-500">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-10 sm:py-16 lg:py-20">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6 text-2xl font-bold tracking-tight text-slate-900 sm:mb-12 sm:text-3xl lg:text-4xl"
        >
          Loved by hosts everywhere
        </motion.h2>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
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
      <section className="py-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-center shadow-card-hover sm:p-10 lg:p-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px),radial-gradient(circle_at_80%_60%,white_1px,transparent_1px)] [background-size:40px_40px]"
          />
          <div className="relative">
            <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
              Your event deserves the best
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:mt-4 sm:text-base">
              Join thousands planning weddings, birthdays, and corporate events the easy way.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center">
              <Link
                to="/vendors"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover sm:w-auto"
              >
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 sm:w-auto"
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
