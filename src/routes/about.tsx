import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Silav Weddings" },
      { name: "description", content: "Learn about Silav Weddings, the premier marketplace for finding and booking trusted wedding vendors across Kurdistan and Iraq." },
      { property: "og:title", content: "About — Silav Weddings" },
      { property: "og:description", content: "Learn about Silav Weddings, the premier marketplace for finding and booking trusted wedding vendors across Kurdistan and Iraq." },
      { property: "og:url", content: "https://hubble-book.lovable.app/about" },
    ],
    links: [
      { rel: "canonical", href: "https://hubble-book.lovable.app/about" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.about")}
        description={undefined}
      />
    </AppShell>
  );
}
