import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function FaqsPage() {
  await requireAdmin();
  return <SectionListPage section="faqs" />;
}