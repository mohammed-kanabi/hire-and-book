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
      <section className="relative overflow-hidden py-20 lg:py-28">
        {/* Dancing characters (pure SVG + motion) */}
        <DancingCrew reduce={!!reduce} />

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

        <div className="relative grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            className="lg:col-span-7"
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
              className="mt-6 max-w-xl text-lg text-slate-500 sm:text-xl"
            >
              {t("tagline_full")}
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-8 flex flex-wrap gap-3"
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

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-8 flex items-center gap-4 text-sm text-slate-500"
            >
              <div className="flex -space-x-2">
                {["#6366f1", "#ec4899", "#f59e0b", "#10b981"].map((c) => (
                  <span
                    key={c}
                    className="inline-block h-8 w-8 rounded-full border-2 border-white"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="ms-2 font-semibold text-slate-900">4.9</span>
                <span>from 3,200+ reviews</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero visual: floating cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto aspect-square max-w-md">
              <div className="absolute inset-6 rounded-3xl bg-gradient-brand opacity-90 shadow-card-hover" />
              <motion.div
                className="absolute start-0 top-8 w-56 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-hover"
                animate={reduce ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-brand-soft text-primary">
                    <Camera className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Studio Nova</p>
                    <p className="text-xs text-slate-500">Photography · $$</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-slate-900">4.9</span>
                  <span className="text-slate-500">· 214 reviews</span>
                </div>
              </motion.div>

              <motion.div
                className="absolute -end-2 top-32 w-52 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-hover"
                animate={reduce ? undefined : { y: [0, 12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100 text-secondary">
                    <Cake className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Sweet Atelier</p>
                    <p className="text-xs text-slate-500">Bakery · $</p>
                  </div>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-600">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </div>
              </motion.div>

              <motion.div
                className="absolute bottom-4 start-6 w-60 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-hover"
                animate={reduce ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              >
                <p className="text-xs font-medium text-slate-500">Next booking</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  Sat · Aug 14 · 7:00 PM
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    className="h-full bg-gradient-brand"
                    initial={{ width: 0 }}
                    animate={{ width: "72%" }}
                    transition={{ duration: 1.4, delay: 0.8, ease: "easeOut" }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-500">72% planned</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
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

function DancingCrew({ reduce }: { reduce: boolean }) {
  const dancers = [
    { x: "8%", y: "62%", scale: 1, hue: "#6366f1", skin: "#fcd5b4", delay: 0 },
    { x: "72%", y: "18%", scale: 0.85, hue: "#ec4899", skin: "#f6c4a0", delay: 0.3 },
    { x: "85%", y: "70%", scale: 0.95, hue: "#f59e0b", skin: "#fcd5b4", delay: 0.6 },
    { x: "30%", y: "12%", scale: 0.7, hue: "#10b981", skin: "#e8b48a", delay: 0.9 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dancers.map((d, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: d.x, top: d.y, scale: d.scale }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0.55, y: 0 }}
          transition={{ duration: 0.8, delay: d.delay }}
        >
          <Dancer color={d.hue} skin={d.skin} reduce={reduce} delay={d.delay} />
        </motion.div>
      ))}
      {/* Floating confetti */}
      {Array.from({ length: 14 }).map((_, i) => {
        const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];
        const c = colors[i % colors.length];
        const left = `${(i * 7.3) % 100}%`;
        const delay = (i % 5) * 0.4;
        return (
          <motion.span
            key={`c-${i}`}
            className="absolute top-0 h-2 w-2 rounded-sm"
            style={{ left, background: c }}
            initial={{ y: -20, opacity: 0, rotate: 0 }}
            animate={
              reduce
                ? { opacity: 0.5 }
                : { y: ["-10%", "110%"], opacity: [0, 0.7, 0], rotate: [0, 360] }
            }
            transition={{ duration: 6 + (i % 4), repeat: Infinity, delay, ease: "linear" }}
          />
        );
      })}
    </div>
  );
}

function Dancer({
  color,
  skin,
  reduce,
  delay,
}: {
  color: string;
  skin: string;
  reduce: boolean;
  delay: number;
}) {
  const bounce = reduce ? undefined : { y: [0, -8, 0, -4, 0] };
  const swayL = reduce ? undefined : { rotate: [-15, 25, -15] };
  const swayR = reduce ? undefined : { rotate: [25, -15, 25] };
  const legL = reduce ? undefined : { rotate: [-10, 15, -10] };
  const legR = reduce ? undefined : { rotate: [15, -10, 15] };
  const t = { duration: 1.2, repeat: Infinity, ease: "easeInOut" as const, delay };
  return (
    <motion.svg
      width="90"
      height="120"
      viewBox="0 0 90 120"
      animate={bounce}
      transition={t}
    >
      {/* head */}
      <circle cx="45" cy="20" r="12" fill={skin} stroke={color} strokeWidth="2" />
      {/* body */}
      <rect x="38" y="32" width="14" height="32" rx="6" fill={color} />
      {/* left arm */}
      <motion.rect
        x="32"
        y="34"
        width="6"
        height="26"
        rx="3"
        fill={color}
        style={{ originX: "100%", originY: "0%" }}
        animate={swayL}
        transition={t}
      />
      {/* right arm */}
      <motion.rect
        x="52"
        y="34"
        width="6"
        height="26"
        rx="3"
        fill={color}
        style={{ originX: "0%", originY: "0%" }}
        animate={swayR}
        transition={t}
      />
      {/* left leg */}
      <motion.rect
        x="38"
        y="64"
        width="6"
        height="30"
        rx="3"
        fill="#334155"
        style={{ originX: "50%", originY: "0%" }}
        animate={legL}
        transition={t}
      />
      {/* right leg */}
      <motion.rect
        x="46"
        y="64"
        width="6"
        height="30"
        rx="3"
        fill="#334155"
        style={{ originX: "50%", originY: "0%" }}
        animate={legR}
        transition={t}
      />
      {/* smile */}
      <path d="M40 22 Q45 26 50 22" fill="none" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" />
    </motion.svg>
  );
}
