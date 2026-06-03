import type { ReactNode } from "react";
import { Construction } from "lucide-react";

import { useTranslate } from "@/hooks/useTranslate";

export interface PlaceholderPageProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

export function PlaceholderPage({ title, description, children }: PlaceholderPageProps) {
  const { t } = useTranslate("common");
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold text-foreground">{title}</h1>
      {description && (
        <p className="mt-2 text-muted-foreground">{description}</p>
      )}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
        <Construction className="h-10 w-10 text-muted-foreground" aria-hidden />
        <p className="text-base font-semibold">{t("pages.coming_soon")}</p>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("pages.coming_soon_desc")}
        </p>
        {children}
      </div>
    </div>
  );
}
