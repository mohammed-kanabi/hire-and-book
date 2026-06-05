import { useTranslate } from "@/hooks/useTranslate";
import type { SupportedLanguage } from "@/i18n/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";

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
  const active = FLAGS[currentLang as SupportedLanguage] ?? FLAGS.en;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={active.label}
          className="relative h-8 w-8 overflow-hidden rounded-full ring-2 ring-border hover:ring-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {active.svg}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[12rem] rounded-xl p-2">
        {(Object.keys(FLAGS) as SupportedLanguage[]).map((lang) => {
          const isActive = currentLang === lang;
          return (
            <DropdownMenuItem
              key={lang}
              onClick={() => void changeLanguage(lang)}
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isActive ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <span className="h-4 w-4" />
                )}
                <span className="text-sm font-medium">{FLAGS[lang].label}</span>
              </span>
              <span className="h-6 w-6 overflow-hidden rounded-full ring-1 ring-border">
                {FLAGS[lang].svg}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
