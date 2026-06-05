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
        <defs>
          <clipPath id="ukClip"><circle cx="18" cy="18" r="18" /></clipPath>
        </defs>
        <g clipPath="url(#ukClip)">
          <rect width="36" height="36" fill="#012169" />
          <path d="M0,0 L36,36 M36,0 L0,36" stroke="#fff" strokeWidth="7" />
          <path d="M0,0 L36,36 M36,0 L0,36" stroke="#C8102E" strokeWidth="4" clipPath="url(#ukClip)" />
          <path d="M18,0 V36 M0,18 H36" stroke="#fff" strokeWidth="10" />
          <path d="M18,0 V36 M0,18 H36" stroke="#C8102E" strokeWidth="5" />
        </g>
      </svg>
    ),
  },
  ar: {
    label: "العربية",
    svg: (
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <defs>
          <clipPath id="iqClip"><circle cx="18" cy="18" r="18" /></clipPath>
        </defs>
        <g clipPath="url(#iqClip)">
          <rect width="36" height="12" y="0" fill="#CE1126" />
          <rect width="36" height="12" y="12" fill="#fff" />
          <rect width="36" height="12" y="24" fill="#000" />
          <text x="18" y="17.5" textAnchor="middle" fontSize="6" fill="#007A3D" fontWeight="700" fontFamily="serif">الله أكبر</text>
        </g>
      </svg>
    ),
  },
  ckb: {
    label: "کوردی",
    svg: (
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <defs>
          <clipPath id="krClip"><circle cx="18" cy="18" r="18" /></clipPath>
        </defs>
        <g clipPath="url(#krClip)">
          <rect width="36" height="12" y="0" fill="#ED2024" />
          <rect width="36" height="12" y="12" fill="#fff" />
          <rect width="36" height="12" y="24" fill="#268F45" />
          <g transform="translate(18,18)">
            {Array.from({ length: 21 }).map((_, i) => {
              const angle = (i * 360) / 21 - 90;
              return (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                  x2="7"
                  y2="0"
                  stroke="#FEBD11"
                  strokeWidth="1.2"
                  transform={`rotate(${angle})`}
                />
              );
            })}
            <circle r="3.2" fill="#FEBD11" />
          </g>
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
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="relative h-6 w-6 overflow-hidden rounded-full ring-1 ring-border">
            {active.svg}
          </span>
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
              <span className="h-5 w-5 overflow-hidden rounded-full ring-1 ring-border">
                {FLAGS[lang].svg}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
