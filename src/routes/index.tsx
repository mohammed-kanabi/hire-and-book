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
import { useEffect, useRef, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import { DancingCrew } from "@/components/home/DancingCrew";
import { DJ } from "@/components/home/DJ";
import { Newlyweds } from "@/components/home/Newlyweds";
import Stack from "@/components/home/Stack";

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
        {/* Wedding hall — pristine white ballroom */}
        <div aria-hidden className="absolute inset-0 bg-white" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.10),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(244,114,182,0.08),transparent_60%)]" />
        {/* Dotted marble floor */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 opacity-40 [mask-image:linear-gradient(to_top,black,transparent)]"
          style={{
            backgroundImage: "radial-gradient(circle, #e7e5e4 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        {/* Cathedral arches — soft white */}
        <svg
          aria-hidden
          viewBox="0 0 800 400"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="archFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M20 400V210C20 176.863 46.8629 150 80 150V400Z" fill="url(#archFill)" stroke="#e5e7eb" strokeWidth="1" />
          <path d="M150 400V180C150 135.817 185.817 100 230 100V400Z" fill="url(#archFill)" stroke="#e5e7eb" strokeWidth="1" />
          <path d="M300 400V150C300 94.77 344.77 50 400 50C455.23 50 500 94.77 500 150V400Z" fill="url(#archFill)" stroke="#d1d5db" strokeWidth="1.4" />
          <path d="M650 400V180C650 135.817 614.183 100 570 100V400Z" fill="url(#archFill)" stroke="#e5e7eb" strokeWidth="1" />
          <path d="M780 400V210C780 176.863 753.137 150 720 150V400Z" fill="url(#archFill)" stroke="#e5e7eb" strokeWidth="1" />
        </svg>
        {/* Crystal chandelier */}
        <svg
          aria-hidden
          viewBox="0 0 200 110"
          className="pointer-events-none absolute left-1/2 top-0 w-[55%] max-w-md -translate-x-1/2"
          fill="none"
        >
          <path d="M100 0V18M70 34L100 18L130 34M50 52L100 18L150 52M30 72L100 18L170 72" stroke="#cbd5e1" strokeWidth="0.6" />
          <circle cx="100" cy="18" r="2.5" fill="#fef9c3" stroke="#fde68a" strokeWidth="0.5" />
          {[[70,34],[130,34],[50,52],[150,52],[30,72],[170,72],[90,80],[110,80]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="1.6" fill="#ffffff" stroke="#fde68a" strokeWidth="0.4" />
          ))}
        </svg>
        {/* Twinkling fairy lights — white/cream */}
        <div aria-hidden className="pointer-events-none absolute inset-x-12 top-10 flex justify-around">
          {Array.from({ length: 9 }).map((_, i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.9),0_0_22px_6px_rgba(251,191,36,0.35)]"
              style={{ marginTop: `${(i % 3) * 10}px` }}
              animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
        {/* Aisle runner */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 bottom-0 h-2/5 w-[60%] -translate-x-1/2 [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)] bg-gradient-to-t from-white via-white/70 to-transparent" />
        {/* White haze */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white via-white/70 to-transparent" />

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
