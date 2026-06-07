import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Sparkles, Star, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Vendor } from "@/@types/vendor.types";
import { cn } from "@/lib/utils";

export type BentoSize = "hero" | "tall" | "wide" | "regular";

interface Props {
  vendor: Vendor;
  size?: BentoSize;
}

const sizeClasses: Record<BentoSize, string> = {
  hero: "sm:col-span-2 sm:row-span-2 aspect-square sm:aspect-auto",
  tall: "row-span-2 aspect-[3/4] sm:aspect-auto",
  wide: "sm:col-span-2 aspect-[16/10] sm:aspect-[2/1]",
  regular: "aspect-[4/5]",
};

export function VendorBentoCard({ vendor, size = "regular" }: Props) {
  const { t } = useTranslation("vendors");
  const rating = Number(vendor.rating) || 0;
  const isLarge = size === "hero" || size === "wide";

  return (
    <Link
      to="/vendors/$vendorId"
      params={{ vendorId: vendor.id }}
      className={cn(
        "group relative block overflow-hidden rounded-3xl border border-border/60 bg-card shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        sizeClasses[size],
      )}
    >
      {/* Cover image */}
      {vendor.cover_image_url ? (
        <img
          src={vendor.cover_image_url}
          alt={vendor.business_name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-brand-soft text-6xl font-bold text-primary/40">
          {vendor.business_name.charAt(0)}
        </div>
      )}

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

      {/* Brand tint on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-transparent to-secondary/0 opacity-0 transition-opacity duration-500 group-hover:opacity-40" />

      {/* Top row — badges + arrow */}
      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {vendor.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground shadow-md backdrop-blur">
              <Sparkles className="h-3 w-3" />
              {t("card.featured")}
            </span>
          )}
          {vendor.verification_status === "approved" && (
            <span className="inline-flex items-center gap-1 rounded-full glass-strong px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground shadow-md">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              {t("card.verified")}
            </span>
          )}
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-foreground shadow-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/75">
          {t(`business_types.${vendor.business_type}`)}
        </p>
        <h3
          className={cn(
            "mt-1.5 font-semibold leading-tight drop-shadow-lg",
            isLarge ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
          )}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {vendor.business_name}
        </h3>

        {isLarge && vendor.description && (
          <p className="mt-2 line-clamp-2 max-w-md text-sm text-white/80">
            {vendor.description}
          </p>
        )}

        <div className="mt-3 flex items-center gap-3 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-secondary text-secondary" />
            <span className="font-semibold">{rating.toFixed(1)}</span>
            <span className="text-white/70">({vendor.total_reviews ?? 0})</span>
          </span>
          {vendor.city && (
            <span className="inline-flex items-center gap-1 text-white/80">
              <MapPin className="h-3.5 w-3.5" />
              {vendor.city}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
