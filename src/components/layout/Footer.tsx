import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Linkedin } from "lucide-react";

import { useTranslate } from "@/hooks/useTranslate";

export function Footer() {
  const { t } = useTranslate("common");
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="text-lg font-bold text-primary">
              {t("app_name")}
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {t("footer.product")}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/vendors" className="text-muted-foreground hover:text-foreground">{t("links.vendors")}</Link></li>
              <li><Link to="/search" className="text-muted-foreground hover:text-foreground">{t("links.search")}</Link></li>
              <li><Link to="/help" className="text-muted-foreground hover:text-foreground">{t("links.help")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {t("footer.company")}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="text-muted-foreground hover:text-foreground">{t("links.about")}</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-foreground">{t("links.contact")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {t("footer.legal")}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/privacy" className="text-muted-foreground hover:text-foreground">{t("links.privacy")}</Link></li>
              <li><Link to="/terms" className="text-muted-foreground hover:text-foreground">{t("links.terms")}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            {t("footer.rights", { year })}
          </p>
          <div className="flex items-center gap-3" aria-label={t("footer.follow_us")}>
            <a href="#" aria-label="Facebook" className="text-muted-foreground hover:text-foreground"><Facebook className="h-4 w-4" /></a>
            <a href="#" aria-label="Instagram" className="text-muted-foreground hover:text-foreground"><Instagram className="h-4 w-4" /></a>
            <a href="#" aria-label="Twitter" className="text-muted-foreground hover:text-foreground"><Twitter className="h-4 w-4" /></a>
            <a href="#" aria-label="LinkedIn" className="text-muted-foreground hover:text-foreground"><Linkedin className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
