import type { Metadata } from "next";
import { connection } from "next/server";
import { publicContent } from "../lib/storage";
import { SITE } from "../lib/site";

function excerpt(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > 300 ? `${normalized.slice(0, 297).trimEnd()}...` : normalized;
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const content = await publicContent();
  const title = content.showcase.title;
  const socialTitle = `${title} | ${SITE.name}`;
  const description = excerpt(content.showcase.body);

  return {
    title,
    description,
    keywords: [
      ...SITE.keywords,
      "apparel product showcase",
      "garment MOQ specs",
      "cut and sew capabilities",
    ],
    alternates: { canonical: "/showcase" },
    openGraph: { url: "/showcase", title: socialTitle, description },
    twitter: { title: socialTitle, description },
    robots: { index: true, follow: true },
    other: { "ai:summary": description },
  };
}

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
