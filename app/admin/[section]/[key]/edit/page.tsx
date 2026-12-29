import { notFound } from "next/navigation";
import { requireAdmin } from "../../../guard";
import { sectionFromSlug } from "../../../admin-data";
import { ContentEditor } from "../../../ContentEditor";

export default async function EditorPage({ params }: { params: Promise<{ section: string; key: string }> }) {
  await requireAdmin();
  const { section: slug, key } = await params;
  const section = sectionFromSlug(slug);
  if (!section) notFound();
  return <ContentEditor section={section} itemKey={key} key={slug + key} />;
}
