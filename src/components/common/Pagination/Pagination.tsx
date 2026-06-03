import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type { PaginationProps } from "./Pagination.types";

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function getPages(page: number, total: number, siblings: number): (number | "...")[] {
  const totalNumbers = siblings * 2 + 5;
  if (total <= totalNumbers) return range(1, total);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const showLeftDots = left > 2;
  const showRightDots = right < total - 1;
  const pages: (number | "...")[] = [1];
  if (showLeftDots) pages.push("...");
  pages.push(...range(left, right));
  if (showRightDots) pages.push("...");
  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
  siblingCount = 1,
}: PaginationProps) {
  const { t, i18n } = useTranslation("common");
  if (totalPages <= 1) return null;
  const isRtl = i18n.dir() === "rtl";
  const pages = getPages(page, totalPages, siblingCount);
  const goPrev = () => page > 1 && onPageChange(page - 1);
  const goNext = () => page < totalPages && onPageChange(page + 1);

  return (
    <nav
      className={cn("flex items-center justify-center gap-1", className)}
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={goPrev}
        disabled={page <= 1}
        aria-label={t("previous")}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-sm disabled:opacity-40 hover:bg-accent hover:text-accent-foreground"
      >
        {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
      {pages.map((p, idx) =>
        p === "..." ? (
          <span key={`d-${idx}`} className="px-2 text-muted-foreground">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm",
              p === page
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={goNext}
        disabled={page >= totalPages}
        aria-label={t("next")}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-sm disabled:opacity-40 hover:bg-accent hover:text-accent-foreground"
      >
        {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
    </nav>
  );
}
