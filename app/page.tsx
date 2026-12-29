import { Suspense } from "react";
import { connection } from "next/server";
import { publicContent } from "./lib/storage";
import type { Metadata } from "next";
import { Landing } from "./components/Landing";
import { HomeSeoContent } from "./components/SeoContent";
import { JsonLd } from "./components/JsonLd";
import { SITE } from "./lib/site";
import { homeGraph } from "./lib/structured-data";

function excerpt(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;
  const boundary = normalized.lastIndexOf(" ", 157);
  return `${normalized.slice(0, boundary > 100 ? boundary : 157).trimEnd()}...`;
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const content = await publicContent();
  const title = `Apparel Sourcing in Bangladesh | ${SITE.name}`;
  const description = excerpt(content.home.overview.body);

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: "/",
      types: {
        "text/plain": [
          { url: "/llms.txt", title: "Company information" },
          { url: "/llms-full.txt", title: "Services and capabilities" },
        ],
      },
    },
    openGraph: { url: "/", title, description },
    twitter: { title, description },
  };
}

async function HomeContent() {
  await connection();
  const content = await publicContent();
  return (
    <>
      <JsonLd data={homeGraph(content)} />
      <Landing content={content} seoSlot={<HomeSeoContent {...content} />} />
    </>
  );
}

export default function Home() {
  return <Suspense><HomeContent /></Suspense>;
}
