import { useTranslate } from "@/hooks/useTranslate";
import type { SupportedLanguage } from "@/i18n/config";

const FLAGS: Record<SupportedLanguage, { label: string; svg: React.ReactNode }> = {
  en: {
    label: "English",
    svg: (
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <circle cx="18" cy="18" r="18" fill="#00247d" />
        <path d="M18 0v36M0 18h36" stroke="#fff" strokeWidth="7.2" />
        <path d="M18 0v36M0 18h36" stroke="#cf142b" strokeWidth="4.8" />
        <path d="M0 0l36 36M36 0L0 36" stroke="#fff" strokeWidth="12" />
        <path d="M0 0l36 36M36 0L0 36" stroke="#cf142b" strokeWidth="7.2" />
        <path d="M18 0v36M0 18h36" stroke="#fff" strokeWidth="7.2" />
        <path d="M18 0v36M0 18h36" stroke="#cf142b" strokeWidth="4.8" />
      </svg>
    ),
  },
  ar: {
    label: "العربية",
    svg: (
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <circle cx="18" cy="18" r="18" fill="#fff" />
        <clipPath id="iraqClip">
          <circle cx="18" cy="18" r="18" />
        </clipPath>
        <g clipPath="url(#iraqClip)">
          <rect x="0" y="0" width="36" height="12" fill="#000" />
          <rect x="0" y="12" width="36" height="12" fill="#fff" />
          <rect x="0" y="24" width="36" height="12" fill="#007a3d" />
          <path d="M20 14.5l1.2 3.7h3.8l-3 2.2 1.1 3.6-3.1-2.3-3.1 2.3 1.1-3.6-3-2.2h3.8z" fill="#cf142b" />
        </g>
      </svg>
    ),
  },
  ckb: {
    label: "کوردی",
    svg: (
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <circle cx="18" cy="18" r="18" fill="#d92223" />
        <g transform="translate(18,18)">
          {Array.from({ length: 21 }).map((_, i) => {
            const angle = (i * 360) / 21;
            return (
              <line
                key={i}
                x1="0"
                y1="-11"
                x2="0"
                y2="-6.5"
                stroke="#f9d71c"
                strokeWidth="1.6"
                transform={`rotate(${angle})`}
              />
            );
          })}
          <circle r="5" fill="#f9d71c" />
        </g>
      </svg>
    ),
  },
};

export function LanguageSwitcher() {
  const { currentLang, changeLanguage } = useTranslate("common");

  return (
    <div className="flex items-center gap-2">
      {(Object.keys(FLAGS) as SupportedLanguage[]).map((lang) => {
        const isActive = currentLang === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => void changeLanguage(lang)}
            aria-label={FLAGS[lang].label}
            title={FLAGS[lang].label}
            className={`relative h-7 w-7 overflow-hidden rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive
                ? "ring-2 ring-primary ring-offset-1 ring-offset-background scale-110"
                : "opacity-60 hover:opacity-100 hover:scale-105"
            }`}
          >
            {FLAGS[lang].svg}
          </button>
        );
      })}
    </div>
  );
}
