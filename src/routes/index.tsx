import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Star,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import Stack from "@/components/home/Stack";
import { Newlyweds } from "@/components/home/Newlyweds";
import DomeGallery from "@/components/home/DomeGallery";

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

  return (
    <AppShell>
      {/* ===== HERO ===== */}
      <section
        className="relative overflow-hidden"
        style={{ background: "#120F17", minHeight: "min(92vh, 820px)" }}
      >
        {/* Interactive dome of moments behind the headline */}
        <div className="absolute inset-0">
          <DomeGallery
            grayscale={false}
            fit={0.6}
            minRadius={420}
            padFactor={0.18}
            overlayBlurColor="#120F17"
            imageBorderRadius="20px"
            openedImageBorderRadius="24px"
            openedImageWidth="340px"
            openedImageHeight="420px"
          />
        </div>

        {/* Soft brand wash on top of the dome to keep text readable */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 50%, rgba(18,15,23,0.35) 0%, rgba(18,15,23,0.75) 70%, rgba(18,15,23,0.92) 100%)",
          }}
        />

        <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-center px-4 py-20 text-center sm:py-28">
          <motion.div
            className="mx-auto max-w-3xl"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          >

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-8 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl lg:text-5xl text-balance leading-[1.15]"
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


            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mt-14 flex flex-wrap justify-center gap-4"
            >
              <Link
                to="/vendors"
                className="group inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
              >
                Explore vendors
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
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
              span: "h-56 sm:h-72",
            },
            {
              label: "Stunning Venues",
              sub: "From historic estates to modern lofts.",
              img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1200",
              span: "col-span-2 h-56 sm:h-72 md:col-span-2 md:row-span-2 md:h-auto md:min-h-[576px]",
              variant: "featured",
            },
            {
              label: "DJs & Music",
              sub: "89 Verified Pros",
              img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800",
              span: "h-56 sm:h-72",
            },
            {
              label: "Caterers",
              sub: "56 Verified Pros",
              img: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800",
              span: "col-span-2 h-56 sm:h-80 lg:col-span-2",
            },
            {
              label: "Florists",
              sub: "42 Verified Pros",
              img: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=800",
              span: "col-span-2 h-56 sm:h-80 md:col-span-1 lg:col-span-2",
            },
            {
              label: "Wedding Planners",
              sub: "The masterminds behind every seamless celebration.",
              img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200",
              span: "col-span-4 h-72 sm:h-80 md:col-span-3 lg:col-span-4",
              variant: "wide",
            },
          ];
          return (
            <div className="grid grid-cols-4 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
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
                    className="group relative block h-full w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${c.img})` }}
                    />
                    {c.variant === "wide" ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/40" />
                        <div className="absolute inset-0 flex flex-col justify-between gap-4 p-5 text-white sm:gap-6 sm:p-10 sm:flex-row sm:items-end">
                          <div className="max-w-xl">
                            <span className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur sm:mb-3 sm:text-xs">
                              Featured
                            </span>
                            <p className="text-xl font-bold sm:text-3xl md:text-4xl">{c.label}</p>
                            <p className="mt-1 text-sm text-white/80 sm:mt-2 sm:text-base">{c.sub}</p>
                          </div>
                          <div className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-lg transition-transform group-hover:translate-x-1 sm:px-5 sm:py-3 sm:text-sm sm:self-auto">
                            <span>View all planners</span>
                            <ArrowRight className="h-4 w-4" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent mx-0" />
                        <div className="absolute bottom-3 left-3 right-3 text-white sm:bottom-6 sm:left-6 sm:right-auto">
                          {c.variant === "featured" && (
                            <span className="mb-1.5 inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white sm:mb-3 sm:px-3 sm:py-1 sm:text-xs">
                              Most Popular
                            </span>
                          )}
                          <p
                            className={`font-semibold ${
                              c.variant === "featured" ? "text-xs font-bold leading-tight sm:text-3xl" : "text-xs leading-tight sm:text-xl"
                            }`}
                          >
                            {c.label}
                          </p>
                          <p
                            className={`text-white/80 ${
                              c.variant === "featured"
                                ? "line-clamp-2 text-[11px] leading-snug sm:line-clamp-none sm:text-lg"
                                : "line-clamp-2 text-[11px] leading-snug sm:line-clamp-none sm:text-sm"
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
      {/* ===== MOMENTS — interactive stack ===== */}
      <section className="py-24">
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
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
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
            <div className="w-[260px] h-[320px] sm:w-[320px] sm:h-[380px]">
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
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ))}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== HOW IT WORKS — editorial step numbers ===== */}
      {/* ===== HOW IT WORKS — editorial zigzag ===== */}
      {/* ===== FEATURED VENDORS — magazine index ===== */}
      <section className="py-24">
        <div className="mb-12 flex items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-indigo-600">Editor's Picks</p>
            <h3 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Top vendors this week
            </h3>
          </div>
          <Link
            to="/vendors"
            className="group hidden items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-slate-700 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Aurora Studio",
              category: "Photography",
              rating: "4.9",
              img: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=900",
            },
            {
              name: "Maison Floret",
              category: "Florals",
              rating: "4.8",
              img: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&q=80&w=900",
            },
            {
              name: "Beat Society",
              category: "DJ",
              rating: "4.9",
              img: "https://images.unsplash.com/photo-1493676304819-0d7a8d026dcf?auto=format&fit=crop&q=80&w=900",
            },
          ].map((v) => (
            <Link
              key={v.name}
              to="/vendors"
              className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={v.img}
                  alt={v.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {v.rating}
                </div>
              </div>
              <div className="pt-4">
                <h4 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {v.name}
                </h4>
                <p className="mt-1 text-sm text-slate-500">{v.category}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center sm:hidden">
          <Link
            to="/vendors"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
          >
            View all vendors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ===== CTA — simple ===== */}
      <section className="pb-24">
        <div className="rounded-3xl bg-slate-900 px-8 py-16 text-center md:px-12 md:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
            Ready to plan your event?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-slate-300">
            Browse trusted vendors and book in minutes.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/vendors"
              className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-slate-900 transition-all hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex h-12 min-w-[180px] items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition-all hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Become a vendor
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
