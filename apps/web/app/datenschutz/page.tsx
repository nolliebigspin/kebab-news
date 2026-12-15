import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("datenschutz");
  return pageMetadata({
    title: t("page_title"),
    description:
      "Datenschutzerklärung von kebab.news: welche Daten wir verarbeiten, wofür, und welche Rechte du hast.",
    path: "/datenschutz",
  });
}

const sections = [
  ["verantwortlicher", "controller", ["controller_body"]],
  ["hosting", "hosting", ["hosting_body", "logs_body", "transfers_body"]],
  ["datenbank", "database", ["database_body"]],
  ["anmeldung", "account", ["account_body", "session_body", "deletion_body"]],
  ["darstellung", "theme", ["theme_body"]],
  ["kommentare", "comments", ["comments_body", "voting_body", "reports_body"]],
  ["teilen", "share", ["share_body"]],
  ["reichweite", "analytics", ["analytics_body", "analytics_details"]],
  ["artikel", "editorial", ["editorial_body"]],
  ["kontakt", "contact", ["contact_body"]],
  ["rechte", "rights", ["rights_body"]],
  ["widerspruch", "objection", ["objection_body"]],
] as const;

const linkStyle = "text-brand-ink underline underline-offset-2 hover:text-ink";

export default async function DatenschutzPage() {
  const [t, operator] = await Promise.all([
    getTranslations("datenschutz"),
    getTranslations("impressum"),
  ]);
  const email = operator("contact_email");
  const link = (href: string) => (text: ReactNode) => (
    <a className={linkStyle} href={href}>
      {text}
    </a>
  );
  const values = {
    name: operator("operator_name"),
    street: operator("operator_street"),
    city: operator("operator_city"),
    country: operator("operator_country"),
    email,
    mail: link(`mailto:${email}`),
    legal: (text: ReactNode) => (
      <Link className={linkStyle} href="/impressum">
        {text}
      </Link>
    ),
    dpa: link("https://vercel.com/legal/dpa"),
    analytics: link("https://vercel.com/docs/analytics/privacy-policy"),
    authority: link(
      "https://datenschutz-hamburg.de/service-information/beschwerde-oder-hinweis-einreichen"
    ),
  };

  return (
    <Container width="prose" as="article" className="py-12 sm:py-16">
      <PageHeader title={t("page_title")} lede={t("intro")} className="mb-8">
        <time dateTime="2026-12-15" className="text-ink-mute text-sm">
          {t("updated")}
        </time>
      </PageHeader>
      <nav aria-label={t("page_title")} className="mb-10 border-line-soft border-y py-5">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {sections.map(([id, key]) => (
            <li key={id}>
              <a href={`#${id}`} className={linkStyle}>
                {t(`${key}_heading`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-8 text-[1.0625rem] text-ink leading-relaxed">
        {sections.map(([id, key, paragraphs]) => (
          <section key={id} id={id} className="space-y-3">
            <h2 className="font-display text-xl">{t(`${key}_heading`)}</h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-ink-soft">
                {t.rich(paragraph, values)}
              </p>
            ))}
          </section>
        ))}
      </div>
    </Container>
  );
}
