import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Silav Weddings" },
      { name: "description", content: "Get in touch with Silav Weddings for support, partnerships, or vendor inquiries." },
      { property: "og:title", content: "Contact — Silav Weddings" },
      { property: "og:description", content: "Get in touch with Silav Weddings for support, partnerships, or vendor inquiries." },
      { property: "og:url", content: "https://silavweddings.com/contact" },
    ],
    links: [
      { rel: "canonical", href: "https://silavweddings.com/contact" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.contact")}
        description={undefined}
      />
    </AppShell>
  );
}
