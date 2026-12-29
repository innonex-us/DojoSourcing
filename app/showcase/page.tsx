import { Suspense } from "react";
import { connection } from "next/server";
import { JsonLd } from "../components/JsonLd";
import { ShowcaseSeoContent } from "../components/SeoContent";
import { publicContent } from "../lib/storage";
import { showcaseGraph } from "../lib/structured-data";
import { ShowcaseClient } from "./ShowcaseClient";

async function PublishedShowcase() {
  await connection();
  const content = await publicContent();
  return (
    <>
      <JsonLd data={showcaseGraph(content)} />
      <ShowcaseClient content={content} seoSlot={<ShowcaseSeoContent {...content} />} />
    </>
  );
}

export default function ShowcasePage() {
  return <Suspense><PublishedShowcase /></Suspense>;
}
