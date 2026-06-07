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
      <svg viewBox="0 0 60 36" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="60" height="36" fill="#012169" />
        <path d="M0,0 L60,36 M60,0 L0,36" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,36 M60,0 L0,36" stroke="#C8102E" strokeWidth="3" />
        <path d="M30,0 V36 M0,18 H60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 V36 M0,18 H60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    ),
  },
  ar: {
    label: "العربية",
    svg: (
      <svg viewBox="0 0 60 36" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="60" height="12" y="0" fill="#CE1126" />
        <rect width="60" height="12" y="12" fill="#fff" />
        <rect width="60" height="12" y="24" fill="#000" />
        <text x="30" y="17.8" textAnchor="middle" fontSize="6" fill="#007A3D" fontWeight="700" fontFamily="serif">الله أكبر</text>
      </svg>
    ),
  },
  ckb: {
    label: "کوردی",
    svg: (
      <svg viewBox="0 0 60 36" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="60" height="12" y="0" fill="#ED2024" />
        <rect width="60" height="12" y="12" fill="#fff" />
        <rect width="60" height="12" y="24" fill="#268F45" />
        <g transform="translate(30,18)">
            {Array.from({ length: 21 }).map((_, i) => {
              const angle = (i * 360) / 21 - 90;
              return (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                x2="8"
                  y2="0"
                  stroke="#FEBD11"
                strokeWidth="1.3"
                  transform={`rotate(${angle})`}
                />
              );
            })}
          <circle r="3.5" fill="#FEBD11" />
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
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="relative block h-5 w-5 overflow-hidden rounded-full shadow-sm ring-1 ring-border/60">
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
              <span className="block h-5 w-5 overflow-hidden rounded-full shadow-sm ring-1 ring-border/60">
                {FLAGS[lang].svg}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
