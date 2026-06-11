import { useState } from "react";
import { Download, Share, X } from "lucide-react";

import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface InstallButtonProps {
  className?: string;
  /** Full-width layout for the mobile menu. */
  block?: boolean;
}

/**
 * "Install app" button that adds the site to the home screen as a shortcut.
 * Hidden when the app is already installed or the browser can't install it.
 * On iOS Safari (no install API) it reveals manual instructions instead.
 */
export function InstallButton({ className, block }: InstallButtonProps) {
  const { t } = useTranslate("common");
  const { canInstall, isIos, promptInstall } = useInstallPrompt();
  const [showIosHint, setShowIosHint] = useState(false);

  if (!canInstall) return null;

  const handleClick = () => {
    if (isIos) {
      setShowIosHint((v) => !v);
    } else {
      void promptInstall();
    }
  };

  return (
    <div className={cn("relative", block && "w-full")}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={t("install.button")}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          block && "w-full",
          className,
        )}
      >
        <Download className="h-4 w-4" aria-hidden />
        {t("install.button")}
      </button>

      {isIos && showIosHint && (
        <div
          role="dialog"
          className="absolute end-0 z-40 mt-2 w-64 rounded-lg border border-border bg-popover p-3 text-sm shadow-lg"
        >
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => setShowIosHint(false)}
            className="absolute end-2 top-2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="pe-5 text-foreground">
            {t("install.ios_hint")}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-muted-foreground">
            <Share className="h-4 w-4" aria-hidden /> {t("install.ios_share")}
          </p>
        </div>
      )}
    </div>
  );
}
