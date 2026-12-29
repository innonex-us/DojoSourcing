import type { Metadata } from "next";
import { connection } from "next/server";
import { publicContent } from "../lib/storage";
import { SITE } from "../lib/site";

function excerpt(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;
  const boundary = normalized.lastIndexOf(" ", 157);
  return `${normalized.slice(0, boundary > 100 ? boundary : 157).trimEnd()}...`;
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const content = await publicContent();
  const title = "Apparel Production Capabilities";
  const socialTitle = `${title} | ${SITE.name}`;
  const description = excerpt(
    `Explore apparel design, tech packs, factory production, quality checks and shipping for clothing brands. ${content.showcase.body}`,
  );

  return {
    title,
    description,
    alternates: { canonical: "/showcase" },
    openGraph: { url: "/showcase", title: socialTitle, description },
    twitter: { title: socialTitle, description },
    robots: { index: true, follow: true },
  };
}

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
