import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  Pause,
  Play,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useGesture } from "@use-gesture/react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";
import Stack from "@/components/home/Stack";
import DomeGallery, { type DomeGalleryHandle } from "@/components/home/DomeGallery";
import { listActiveHeroImages } from "@/lib/api/hero-gallery.functions";
import { listActiveRealMoments } from "@/lib/api/real-moments.functions";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { vendorsApi } from "@/features/vendors";
import type { BusinessType, Vendor } from "@/@types/database.types";

const heroImagesQuery = queryOptions({
  queryKey: ["hero-gallery", "active"],
  queryFn: () => listActiveHeroImages(),
  staleTime: 5 * 60_000,
});

const realMomentsQuery = queryOptions({
  queryKey: ["real-moments", "active"],
  queryFn: () => listActiveRealMoments(),
  staleTime: 5 * 60_000,
});


const featuredVendorsQuery = queryOptions({
  queryKey: ["vendors", "featured", 3],
  queryFn: () => vendorsApi.featured(3),
  staleTime: 60_000,
});

const vendorStatsQuery = queryOptions({
  queryKey: ["vendor-stats"],
  queryFn: async (): Promise<Record<BusinessType, number>> => {
    const { data, error } = await supabase
      .from("vendors")
      .select("business_type")
      .eq("verification_status", "approved");
    if (error) throw error;
    const counts: Record<BusinessType, number> = {
      catering: 0, photography: 0, decoration: 0,
      venue: 0, entertainment: 0, other: 0,
    };
    (data ?? []).forEach((v) => { counts[v.business_type as BusinessType]++; });
    return counts;
  },
  staleTime: 60_000,
});

type HomeTileRow = {
  id: string;
  tile_key: string;
  label: string;
  sub: string;
  badge: string;
  image_url: string;
  variant: string;
  span_class: string;
  sort_order: number;
  is_active: boolean;
  label_i18n?: Record<string, string> | null;
  sub_i18n?: Record<string, string> | null;
  badge_i18n?: Record<string, string> | null;
};

const homeTilesQuery = queryOptions({
  queryKey: ["home-tiles"],
  queryFn: async (): Promise<HomeTileRow[]> => {
    const { data, error } = await (supabase.from("home_category_tiles") as any)
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []) as HomeTileRow[];
  },
  staleTime: 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Silav Weddings — Vendor Marketplace & Bookings" },
      { name: "description", content: "Browse trusted wedding vendors and book in minutes." },
      { property: "og:title", content: "Silav Weddings — Vendor Marketplace & Bookings" },
      { property: "og:description", content: "Browse trusted wedding vendors, view portfolios, and book your perfect team in minutes." },
      { property: "og:url", content: "https://silavweddings.com/" },
    ],
    links: [
      { rel: "canonical", href: "https://silavweddings.com/" },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(heroImagesQuery);
    context.queryClient.prefetchQuery(realMomentsQuery);
    context.queryClient.prefetchQuery(featuredVendorsQuery);
    context.queryClient.prefetchQuery(vendorStatsQuery);
    context.queryClient.prefetchQuery(homeTilesQuery);
  },

  errorComponent: ErrorBoundary,
  notFoundComponent: NotFoundBoundary,
  component: HomePage,
});

function ErrorBoundary({ error }: { error: Error }) {
  const { t } = useTranslate("common");
  return (
    <div role="alert" className="p-8 text-center text-sm text-muted-foreground">
      {t("home.load_failed", { message: error.message })}
    </div>
  );
}

function NotFoundBoundary() {
  const { t } = useTranslate("common");
  return <div className="p-8 text-center">{t("home.not_found")}</div>;
}

function HomePage() {
  const { t, currentLang } = useTranslate("common");
  const { data: heroImages } = useSuspenseQuery(heroImagesQuery);
  const { data: featuredVendors = [] } = useQuery(featuredVendorsQuery);
  const { data: realMoments = [] } = useQuery(realMomentsQuery);

  const { data: vendorStats } = useQuery(vendorStatsQuery);
  const { data: dbTiles = [] } = useQuery(homeTilesQuery);
  const galleryImages = heroImages.map((img) => ({ src: img.image_url, alt: img.alt }));

  const countLabel = (type: BusinessType) => {
    const n = vendorStats?.[type] ?? 0;
    return n > 0
      ? t("home.categories.verified_pros", { count: n })
      : t("home.categories.coming_soon");
  };

  return (
    <AppShell>
      {/* ===== HERO ===== */}
      <section
        className="relative bg-background text-foreground font-['Outfit',sans-serif] pt-3 sm:pt-6"
      >
        {/* Full-bleed DomeGallery — fills the entire hero */}
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 h-[46vh] min-h-[320px] max-h-[520px] w-full overflow-hidden rounded-3xl bg-background shadow-gallery sm:h-[52vh] sm:rounded-[2.5rem]"
        >
          <PersistedDomeGallery galleryImages={galleryImages} />
          {/* Visually hidden H1 retained for SEO/accessibility */}
          <h1 className="sr-only">
            {t("home.hero_title")}
          </h1>
          <p className="sr-only">
            {t("home.hero_subtitle")}
          </p>

        </motion.div>
      </section>

      {/* ===== CATEGORIES — bento with imagery ===== */}
      <section className="px-2 pt-12 selection:bg-primary/15 sm:px-3 sm:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col items-center text-center sm:mb-14"
        >
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("home.categories.title")}
          </h2>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
            {t("home.categories.subtitle")}
          </p>
        </motion.div>

        {(() => {
          // Tiles only carry CONTENT. Layout (span/variant) is fixed in code
          // below via LAYOUT so the Vercel build matches local exactly.
          type Tile = {
            label: string;
            sub: string;
            img: string;
            badge?: string;
          };

          const fallbackTiles: Tile[] = [
            {
              label: t("home.categories.photographers"),
              sub: countLabel("photography"),
              img: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=800",
            },
            {
              label: t("home.categories.venues"),
              sub: vendorStats?.venue
                ? t("home.categories.verified_venues", { count: vendorStats.venue })
                : t("home.categories.venues_default_sub"),
              img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1200",
            },
            {
              label: t("home.categories.entertainment"),
              sub: countLabel("entertainment"),
              img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800",
            },
            {
              label: t("home.categories.caterers"),
              sub: countLabel("catering"),
              img: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800",
            },
            {
              label: t("home.categories.decoration"),
              sub: countLabel("decoration"),
              img: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=800",
            },
            {
              label: t("home.categories.other"),
              sub: vendorStats?.other
                ? t("home.categories.more_pros", { count: vendorStats.other })
                : t("home.categories.other_default_sub"),
              img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200",
            },
          ];

          const pickI18n = (
            map: Record<string, string> | null | undefined,
            fallback: string,
          ): string => {
            const v = map?.[currentLang];
            if (v && v.trim()) return v;
            const en = map?.en;
            if (en && en.trim()) return en;
            return fallback;
          };

          const tiles: Tile[] =
            dbTiles.length > 0
              ? dbTiles.map((row) => ({
                  label: pickI18n(row.label_i18n, row.label),
                  sub: pickI18n(row.sub_i18n, row.sub),
                  img: row.image_url,
                  badge: pickI18n(row.badge_i18n, row.badge) || undefined,
                }))
              : fallbackTiles;

          // Layout is FIXED in code (never from the DB) so the production
          // build on Vercel renders identically to local dev. Tailwind only
          // generates CSS for class names it can see in source files — a span
          // string coming from the database would be purged and break the grid.
          // Mobile: row 1 = 3 tiles, row 2 = 2 tiles, row 3 = 1 full-width tile.
          // This page always renders inside the fixed ~430px mobile frame
          // (AppShell max-w), so the grid must stay 2 columns at EVERY screen
          // size. md:/lg: prefixes respond to the browser window, not the
          // frame, so they would wrongly cram 3–4 tiny columns into the frame
          // on desktop. Keep spans breakpoint-free.
          const LAYOUT: { span: string; variant: "default" | "featured" | "wide" }[] = [
            { span: "col-span-1 h-48", variant: "default" },
            { span: "col-span-2 h-60", variant: "featured" },
            { span: "col-span-1 h-48", variant: "default" },
            { span: "col-span-1 h-48", variant: "default" },
            { span: "col-span-1 h-48", variant: "default" },
            { span: "col-span-2 h-52", variant: "wide" },
          ];
          const fallbackLayout = { span: "col-span-1 h-48", variant: "default" as const };

          return (
            <div className="grid grid-flow-dense grid-cols-2 gap-3">
              {tiles.map((c, i) => {
                const layout = LAYOUT[i] ?? fallbackLayout;
                return (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className={layout.span}
                >
                  <Link
                    to="/vendors"
                    className="group relative block h-full w-full overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${c.img})` }}
                    />
                    {layout.variant === "wide" ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-between gap-4 p-5 text-primary-foreground sm:gap-6 sm:p-10 sm:flex-row sm:items-end">
                          <div className="max-w-xl">
                            <span className="mb-2 inline-block rounded-full bg-background/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur sm:mb-3 sm:text-xs">
                              {c.badge || t("home.categories.featured_badge")}
                            </span>
                            <p className="text-xl font-bold sm:text-3xl md:text-4xl">{c.label}</p>
                            <p className="mt-1 text-sm text-primary-foreground/80 sm:mt-2 sm:text-base">{c.sub}</p>
                          </div>
                          <div className="inline-flex items-center gap-2 self-start rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-lg transition-transform group-hover:translate-x-1 sm:px-5 sm:py-3 sm:text-sm sm:self-auto">
                            <span>{t("home.categories.view_all_planners")}</span>
                            <ArrowRight className="h-4 w-4" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 text-primary-foreground sm:bottom-5 sm:left-5 sm:right-5">
                          {layout.variant === "featured" && (
                            <span className="mb-1.5 inline-block rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground sm:mb-3 sm:px-3 sm:py-1 sm:text-xs">
                              {c.badge || t("home.categories.popular_badge")}
                            </span>
                          )}
                          <p
                            className={`font-semibold leading-tight ${
                              layout.variant === "featured"
                                ? "text-2xl"
                                : "truncate text-base"
                            }`}
                          >
                            {c.label}
                          </p>
                          <p
                            className={`mt-0.5 text-primary-foreground/80 ${
                              layout.variant === "featured"
                                ? "line-clamp-2 text-sm leading-snug"
                                : "truncate text-xs leading-snug"
                            }`}
                          >
                            {c.sub}
                          </p>
                        </div>
                      </>
                    )}
                  </Link>
                </motion.div>
                );
              })}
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
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {t("home.moments.eyebrow")}
            </span>
            <h3 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("home.moments.title")}
            </h3>
            <p className="mt-4 max-w-md text-muted-foreground">
              {t("home.moments.subtitle")}
            </p>
            <Link
              to="/vendors"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
            >
              {t("home.moments.cta")} <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="flex justify-center"
          >
            <div className="w-[min(300px,90vw)] h-[380px] sm:w-[380px] sm:h-[460px] md:w-[420px] md:h-[520px]">
              {realMoments.length > 0 ? (
                <Stack
                  randomRotation
                  sensitivity={140}
                  sendToBackOnClick
                  autoplay
                  autoplayDelay={3200}
                  pauseOnHover
                  cards={realMoments.map((m) => (
                    <img
                      key={m.id}
                      src={m.image_url}
                      alt={m.caption}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ))}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed text-sm text-muted-foreground">
                  {t("home.moments.empty")}
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </section>

      {/* ===== FEATURED VENDORS — real data ===== */}
      {featuredVendors.length > 0 && (
        <section className="py-12">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-primary">{t("home.featured.eyebrow")}</p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {t("home.featured.title")}
              </h3>
            </div>
            <Link
              to="/vendors"
              className="group hidden items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-foreground/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 sm:inline-flex"
            >
              {t("home.featured.view_all")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredVendors.map((v: Vendor) => (
              <Link
                key={v.id}
                to="/vendors/$vendorId"
                params={{ vendorId: v.id }}
                className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  {v.cover_image_url ? (
                    <img
                      src={v.cover_image_url}
                      alt={v.business_name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/15 via-secondary/15 to-rose/15">
                      <span className="text-xl font-bold text-foreground/30">{v.business_name.slice(0, 1)}</span>
                    </div>
                  )}
                  {Number(v.rating) > 0 && (
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
                      <Star className="h-3 w-3 fill-secondary text-secondary" />
                      {Number(v.rating).toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="pt-3">
                  <h4 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {v.business_name}
                  </h4>
                  <p className="mt-0.5 text-sm text-muted-foreground capitalize">
                    {v.business_type}
                    {v.city ? ` · ${v.city}` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center sm:hidden">
            <Link
              to="/vendors"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
            >
              {t("home.featured.view_all_mobile")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* ===== CTA — simple ===== */}
      <section className="pb-24">
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[40px] border border-border bg-card p-8 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)]">
          {/* Soft atmospheric accents */}
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-secondary/25 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full bg-secondary/15 blur-[80px]" />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Icon container */}
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/15 ring-1 ring-secondary/30 shadow-[0_8px_16px_-4px_color-mix(in_oklch,var(--secondary)_25%,transparent)]">
              <CalendarDays className="h-7 w-7 text-secondary" strokeWidth={1.75} />
            </div>

            <h2 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-foreground">
              {t("home.cta.title_prefix")}{" "}
              <span className="bg-gradient-to-r from-secondary to-rose bg-clip-text text-transparent">
                {t("home.cta.title_highlight")}
              </span>
            </h2>

            <p className="mt-4 text-[15px] font-medium leading-relaxed text-muted-foreground">
              {t("home.cta.subtitle")}
            </p>

            <div className="mt-10 flex w-full flex-col gap-3">
              <Link
                to="/vendors"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-foreground px-6 py-4 text-base font-bold text-background transition-all hover:bg-foreground/90 hover:shadow-xl active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
              >
                {t("home.cta.primary")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center rounded-2xl border border-border bg-card px-6 py-4 text-base font-bold text-foreground transition-all hover:border-foreground/20 hover:bg-muted active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
              >
                {t("home.cta.secondary")}
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="h-8 w-8 rounded-full border-2 border-card bg-muted shadow-sm ring-1 ring-border" />
                <div className="h-8 w-8 rounded-full border-2 border-card bg-secondary/40 shadow-sm ring-1 ring-border" />
                <div className="h-8 w-8 rounded-full border-2 border-card bg-primary/40 shadow-sm ring-1 ring-border" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {t("home.cta.active_hosts")}
              </span>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

type GalleryImage = { src: string; alt: string };

function PersistedDomeGallery({ galleryImages }: { galleryImages: GalleryImage[] }) {
  const { t } = useTranslate("common");
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const galleryRef = useRef<DomeGalleryHandle | null>(null);
  const dotsAreaRef = useRef<HTMLDivElement | null>(null);

  const STEP_COUNT = 8;
  const STEP_DEG = 360 / STEP_COUNT;

  const [activeStep, setActiveStep] = useState(0);
  const activeStepRef = useRef(0);
  const lastStepUpdateRef = useRef(0);

  const goToStep = (i: number) => {
    const step = ((i % STEP_COUNT) + STEP_COUNT) % STEP_COUNT;
    const targetY = step * STEP_DEG > 180 ? step * STEP_DEG - 360 : step * STEP_DEG;
    galleryRef.current?.rotateTo(targetY, { animate: true, durationMs: 600 });
    setActiveStep(step);
    activeStepRef.current = step;
  };

  useGesture(
    {
      onDrag: ({ swipe: [sx], tap }) => {
        if (tap) return;
        if (sx === -1) goToStep(activeStepRef.current + 1);
        else if (sx === 1) goToStep(activeStepRef.current - 1);
      },
    },
    {
      target: dotsAreaRef as React.RefObject<HTMLElement>,
      eventOptions: { passive: true },
      drag: { filterTaps: true, swipe: { distance: 30, duration: 400 } },
    },
  );

  // null = still loading prefs (for signed-in users). Defaults used otherwise.
  const [prefs, setPrefs] = useState<{
    autoplay: boolean;
    rotation: { x: number; y: number };
  } | null>(userId ? null : { autoplay: true, rotation: { x: 0, y: 0 } });

  // Live rotation tracked in a ref (updated per-frame, not state) to avoid re-renders.
  const liveRotationRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dirtyRef = useRef(false);

  // Load saved prefs once per signed-in user
  useEffect(() => {
    if (!userId) {
      setPrefs({ autoplay: true, rotation: { x: 0, y: 0 } });
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("gallery_preferences")
        .select("autoplay, rotation_x, rotation_y, active_step")
        .eq("user_id", userId)
        .maybeSingle();
      if (cancelled) return;
      const savedStep = Math.max(0, Math.min(STEP_COUNT - 1, data?.active_step ?? 0));
      const savedRotationY = savedStep * STEP_DEG > 180 ? savedStep * STEP_DEG - 360 : savedStep * STEP_DEG;
      const next = data
        ? {
            autoplay: data.autoplay,
            rotation: { x: data.rotation_x, y: savedRotationY },
          }
        : { autoplay: true, rotation: { x: 0, y: savedRotationY } };
      liveRotationRef.current = next.rotation;
      setActiveStep(savedStep);
      activeStepRef.current = savedStep;
      setPrefs(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Periodic save of rotation + active step while user is signed in
  useEffect(() => {
    if (!userId || !prefs) return;
    const interval = setInterval(() => {
      if (!dirtyRef.current) return;
      dirtyRef.current = false;
      const { x, y } = liveRotationRef.current;
      void supabase
        .from("gallery_preferences")
        .upsert(
          {
            user_id: userId,
            autoplay: prefs.autoplay,
            rotation_x: x,
            rotation_y: y,
            active_step: activeStepRef.current,
          },
          { onConflict: "user_id" },
        );
    }, 2500);

    const flush = () => {
      if (!dirtyRef.current) return;
      const { x, y } = liveRotationRef.current;
      const payload = JSON.stringify({
        user_id: userId,
        autoplay: prefs.autoplay,
        rotation_x: x,
        rotation_y: y,
        active_step: activeStepRef.current,
      });
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/gallery_preferences?on_conflict=user_id`;
      navigator.sendBeacon?.(url, new Blob([payload], { type: "application/json" }));
    };
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pagehide", flush);
    };
  }, [userId, prefs]);

  const toggleAutoplay = () => {
    setPrefs((p) => {
      if (!p) return p;
      const next = { ...p, autoplay: !p.autoplay };
      if (userId) {
        const { x, y } = liveRotationRef.current;
        void supabase
          .from("gallery_preferences")
          .upsert(
            {
              user_id: userId,
              autoplay: next.autoplay,
              rotation_x: x,
              rotation_y: y,
              active_step: activeStepRef.current,
            },
            { onConflict: "user_id" },
          );
      }
      return next;
    });
  };

  // Wait for prefs before mounting so initialRotation is correct
  if (!prefs) return <div className="h-full w-full" />;

  return (
    <>
      <DomeGallery
        ref={galleryRef}
        images={galleryImages.length > 0 ? galleryImages : undefined}
        grayscale={false}
        fit={0.62}
        minRadius={420}
        padFactor={0.16}
        overlayBlurColor="var(--hero-overlay)"
        imageBorderRadius="18px"
        openedImageBorderRadius="24px"
        openedImageWidth="340px"
        openedImageHeight="400px"
        autoplay={prefs.autoplay}
        autoplaySpeed={2.5}
        pauseOnHover
        pauseOnTouch
        initialRotation={prefs.rotation}
        onRotationChange={(r) => {
          liveRotationRef.current = r;
          dirtyRef.current = true;
          const now = performance.now();
          if (now - lastStepUpdateRef.current > 120) {
            lastStepUpdateRef.current = now;
            const normalized = ((r.y % 360) + 360) % 360;
            const step = Math.round(normalized / STEP_DEG) % STEP_COUNT;
            setActiveStep((prev) => {
              if (prev === step) return prev;
              activeStepRef.current = step;
              return step;
            });
          }
        }}
      />
      <button
        type="button"
        onClick={toggleAutoplay}
        aria-label={prefs.autoplay ? t("home.gallery.pause_aria") : t("home.gallery.play_aria")}
        className="absolute right-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-foreground/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-foreground backdrop-blur-md transition hover:bg-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
      >
        {prefs.autoplay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        {prefs.autoplay ? t("home.gallery.pause") : t("home.gallery.play")}
      </button>

      {/* Swipeable pagination dots */}
      <div
        ref={dotsAreaRef}
        className="absolute inset-x-0 bottom-5 z-20 flex touch-pan-y justify-center"
        style={{ touchAction: "pan-y" }}
      >
        <div
          role="tablist"
          aria-label={t("home.gallery.rotation_label")}
          className="flex select-none items-center gap-2 rounded-full border border-foreground/10 bg-foreground/5 px-3 py-2 backdrop-blur-md"
        >
          {Array.from({ length: STEP_COUNT }).map((_, i) => {
            const isActive = i === activeStep;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={t("home.gallery.step_aria", { current: i + 1, total: STEP_COUNT })}
                onClick={() => goToStep(i)}
                className={`rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/70 ${
                  isActive
                    ? "h-2 w-6 bg-primary"
                    : "h-2 w-2 bg-foreground/30 hover:bg-foreground/60"
                }`}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
