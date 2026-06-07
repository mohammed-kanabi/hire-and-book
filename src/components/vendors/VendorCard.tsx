import { Link } from "@tanstack/react-router";
import { Heart, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Vendor } from "@/@types/vendor.types";

export function VendorCard({
  vendor,
  featured = false,
}: {
  vendor: Vendor;
  featured?: boolean;
}) {
  const { t } = useTranslation("vendors");
  const rating = Number(vendor.rating) || 0;
  const isFeatured = featured || vendor.is_featured;
  const isVerified = vendor.verification_status === "approved";

  return (
    <Link
      to="/vendors/$vendorId"
      params={{ vendorId: vendor.id }}
      className="group block animate-fade-in focus:outline-none"
    >
      <article
        className={
          "overflow-hidden rounded-[40px] border border-slate-100 bg-white transition-shadow duration-300 " +
          (isFeatured
            ? "shadow-xl shadow-slate-200/60 hover:shadow-2xl"
            : "shadow-sm hover:shadow-lg")
        }
      >
        {/* Cover */}
        <div
          className={
            "relative overflow-hidden " + (isFeatured ? "h-72" : "h-60")
          }
        >
          {vendor.cover_image_url ? (
            <img
              src={vendor.cover_image_url}
              alt={vendor.business_name}
              loading="lazy"
              className="h-full w-full scale-105 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-100"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 via-stone-100 to-slate-100"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              <span className="text-6xl font-bold italic text-amber-700/40">
                {vendor.business_name.charAt(0)}
              </span>
            </div>
          )}

          {/* Top-left badge */}
          {isFeatured && (
            <div className="absolute left-6 top-6 flex flex-col gap-2">
              <span className="w-fit rounded-lg bg-amber-600 px-3 py-1.5 text-[10px] font-black uppercase tracking-tighter text-white shadow-lg">
                <Sparkles className="mr-1 inline h-3 w-3" />
                {t("card.featured")}
              </span>
            </div>
          )}

          {/* Heart */}
          <button
            type="button"
            aria-label="Save"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-lg transition-all hover:bg-white hover:text-rose-500"
          >
            <Heart className="h-5 w-5" />
          </button>

          {/* Bottom overlay: verified + rating */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
            <div className="flex items-center gap-2">
              {isVerified && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  <ShieldCheck className="h-3 w-3" />
                  {t("card.verified")}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {rating.toFixed(1)}
                <span className="font-medium text-white/70">
                  ({vendor.total_reviews ?? 0})
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className={isFeatured ? "p-7" : "p-6"}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3
                style={{ fontFamily: "'Playfair Display', serif" }}
                className={
                  "line-clamp-1 font-bold leading-tight text-slate-900 " +
                  (isFeatured ? "text-2xl" : "text-xl")
                }
              >
                {vendor.business_name}
              </h3>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs font-bold text-amber-700">
                  {t(`business_types.${vendor.business_type}`)}
                </span>
                {vendor.city && (
                  <span className="text-xs text-slate-400">
                    • {vendor.city}
                  </span>
                )}
              </div>
              {!isFeatured && vendor.description && (
                <p className="mt-3 line-clamp-2 text-xs font-medium italic text-slate-500">
                  "{vendor.description}"
                </p>
              )}
            </div>
          </div>

          {isFeatured && vendor.description && (
            <p className="mt-4 line-clamp-2 text-sm text-slate-500">
              {vendor.description}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-5">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              {vendor.city || "Kurdistan"}
            </span>
            <span className="rounded-xl bg-slate-900 px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white transition-transform group-hover:scale-105">
              View profile
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
