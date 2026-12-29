import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function ExpertisePage() {
  await requireAdmin();
  return <SectionListPage section="expertise" />;
}