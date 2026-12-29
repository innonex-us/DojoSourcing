import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function ShowcasePage() {
  await requireAdmin();
  return <SectionListPage section="projects" />;
}