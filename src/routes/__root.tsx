import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import i18n, { isRtl } from "@/i18n";
import { useTranslation } from "react-i18next";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Silav Weddings — Vendor Marketplace & Bookings" },
      { name: "description", content: "Discover and book trusted wedding vendors — photographers, venues, caterers, and more — all in one place." },
      { name: "author", content: "Silav Weddings" },
      // Mirrors --primary token in src/styles.css (HTML meta cannot read CSS vars).
      { name: "theme-color", content: "#8B5CF6" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Silav Weddings" },
      { property: "og:title", content: "Silav Weddings — Vendor Marketplace & Bookings" },
      { property: "og:description", content: "Discover and book trusted wedding vendors — photographers, venues, caterers, and more — all in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@SilavWeddings" },
      { name: "twitter:title", content: "Silav Weddings — Vendor Marketplace & Bookings" },
      { name: "twitter:description", content: "Discover and book trusted wedding vendors — photographers, venues, caterers, and more — all in one place." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f135dcdd-c9d9-44ad-bdb0-f6f996cff9e0/id-preview-3cb0be17--b31fc4b8-d0d2-4338-be3d-2b3939952526.lovable.app-1780930052739.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f135dcdd-c9d9-44ad-bdb0-f6f996cff9e0/id-preview-3cb0be17--b31fc4b8-d0d2-4338-be3d-2b3939952526.lovable.app-1780930052739.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      // Non-blocking font load: request as low-priority "print" stylesheet,
      // then swap to "all" on load. Fonts already use display=swap, so text
      // paints immediately with the system fallback.
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=Figtree:wght@400;500;600;700&display=swap",
        media: "print",
        onload: "this.media='all'",
      } as unknown as { rel: string; href: string },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    if (typeof document === "undefined") return;
    const required = [
      { rel: "icon", selector: 'link[rel="icon"]' },
      { rel: "shortcut icon", selector: 'link[rel="shortcut icon"]' },
      { rel: "manifest", selector: 'link[rel="manifest"]' },
    ];
    const missing = required.filter((r) => !document.head.querySelector(r.selector));
    if (missing.length) {
      const names = missing.map((m) => m.rel).join(", ");
      console.warn(`[favicon-check] Missing head <link> tags: ${names}`);
      reportLovableError(new Error(`Missing head <link> tags: ${names}`), { boundary: "favicon_runtime_check" });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SiteSettingsProvider>
          <NotificationProvider>
            <HtmlDirSync />
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
            <Toaster richColors closeButton position="top-right" />
          </NotificationProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

/** Keeps <html lang> + dir in sync with the active i18n language. */
function HtmlDirSync() {
  const { i18n: i18nInstance } = useTranslation();
  useEffect(() => {
    const apply = (lng: string) => {
      if (typeof document === "undefined") return;
      document.documentElement.lang = lng;
      document.documentElement.dir = isRtl(lng) ? "rtl" : "ltr";
    };
    apply(i18nInstance.resolvedLanguage ?? "en");
    i18nInstance.on("languageChanged", apply);
    return () => {
      i18nInstance.off("languageChanged", apply);
    };
  }, [i18nInstance]);
  // Touch i18n to ensure init side effects run on the client.
  void i18n;
  return null;
}
