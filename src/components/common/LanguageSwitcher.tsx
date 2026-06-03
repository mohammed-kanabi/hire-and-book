import { Globe } from "lucide-react";

import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n/config";
import { useTranslate } from "@/hooks/useTranslate";

export function LanguageSwitcher() {
  const { t, currentLang, changeLanguage } = useTranslate("common");
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">{t("language")}</span>
      <Globe className="h-4 w-4 text-muted-foreground" aria-hidden />
      <select
        value={currentLang}
        onChange={(e) => void changeLanguage(e.target.value as SupportedLanguage)}
        className="rounded-md border border-border bg-card px-2 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t("language")}
      >
        {SUPPORTED_LANGUAGES.map((lng) => (
          <option key={lng} value={lng}>{LANGUAGE_NAMES[lng]}</option>
        ))}
      </select>
    </label>
  );
}
