import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Rating } from "@/components/common/Rating";
import type { Vendor } from "@/@types/vendor.types";

export function VendorCard({ vendor }: { vendor: Vendor }) {
  const { t } = useTranslation("vendors");
  return (
    <Link
      to="/vendors/$vendorId"
      params={{ vendorId: vendor.id }}
      className="group block focus:outline-none"
    >
      <Card className="flex h-full flex-col gap-3 p-4 transition group-hover:border-primary group-hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="line-clamp-1 text-base font-semibold text-foreground">
              {vendor.business_name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t(`business_types.${vendor.business_type}`)}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {vendor.is_featured && (
              <Badge variant="default" className="gap-1">
                <Sparkles className="h-3 w-3" />
                {t("card.featured")}
              </Badge>
            )}
            {vendor.verification_status === "approved" && (
              <Badge variant="secondary" className="gap-1">
                <ShieldCheck className="h-3 w-3" />
                {t("card.verified")}
              </Badge>
            )}
          </div>
        </div>
        {vendor.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {vendor.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between text-sm">
          <Rating
            value={Number(vendor.rating) || 0}
            showValue
            count={vendor.total_reviews}
            size="sm"
          />
          {vendor.city && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {vendor.city}
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}