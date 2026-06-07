import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Sparkles,
  Star,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import Stack from "@/components/home/Stack";
import DomeGallery from "@/components/home/DomeGallery";
import { listActiveHeroImages } from "@/lib/api/hero-gallery.functions";

const heroImagesQuery = queryOptions({
  queryKey: ["hero-gallery", "active"],
  queryFn: () => listActiveHeroImages(),
  staleTime: 5 * 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evently — Vendor marketplace & bookings" },
      { name: "description", content: "Browse trusted vendors and book in minutes." },
      { property: "og:title", content: "Evently — Vendor marketplace & bookings" },
      { property: "og:description", content: "Browse trusted vendors and book in minutes." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(heroImagesQuery),
  errorComponent: ({ error }) => (
    <div role="alert" className="p-8 text-center text-sm text-slate-600">
      Failed to load homepage: {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-center">Page not found.</div>,
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslate("common");
  const reduce = useReducedMotion();
  const { data: heroImages } = useSuspenseQuery(heroImagesQuery);
  const galleryImages = heroImages.map((img) => ({ src: img.image_url, alt: img.alt }));

  const fadeUp = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <AppShell>
      {/* ===== HERO ===== */}
      <section
        className="relative overflow-hidden bg-slate-950 text-white font-['Outfit',sans-serif]"
      >
        {/* Ambient purple wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(168,85,247,0.18) 0%, rgba(236,72,153,0.08) 35%, transparent 65%)",
          }}
        />

        <div className="relative z-10 mx-auto flex max-w-[480px] flex-col gap-8 px-6 pt-12 pb-14 sm:max-w-2xl sm:gap-10 sm:pt-20 sm:pb-20 lg:max-w-3xl">
          {/* Headline block */}
          <motion.div
            className="text-center"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="mb-5 flex items-center justify-center gap-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 shadow-lg shadow-purple-500/30">
                <Sparkles className="h-4 w-4 text-white" strokeWidth={2.2} />
              </span>
              <span className="text-xl font-bold tracking-tight">Evently</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Events,
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Reimagined.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="mx-auto mt-4 max-w-[280px] text-sm leading-relaxed text-slate-400 sm:max-w-md sm:text-base"
            >
              The next-generation marketplace to discover and book world-class event vendors.
            </motion.p>
          </motion.div>

          {/* Interactive DomeGallery — visual centerpiece */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative mx-auto w-full"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/25 blur-[60px]"
            />
            <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[460px]">
              <DomeGallery
                images={galleryImages.length > 0 ? galleryImages : undefined}
                grayscale={false}
                fit={0.55}
                minRadius={360}
                padFactor={0.18}
                overlayBlurColor="#020617"
                imageBorderRadius="16px"
                openedImageBorderRadius="24px"
                openedImageWidth="320px"
                openedImageHeight="380px"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-500" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Drag to rotate gallery
                </span>
              </div>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col gap-3 sm:mx-auto sm:w-full sm:max-w-md"
          >
            <Link
              to="/vendors"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-4 text-sm font-semibold text-white shadow-[0_12px_24px_-8px_rgba(147,51,234,0.5)] transition-all duration-300 hover:bg-purple-500 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              Explore vendors
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex w-full items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              Become a vendor
            </Link>
          </motion.div>
        </div>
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
