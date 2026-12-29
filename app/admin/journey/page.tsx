import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function JourneyPage() {
  await requireAdmin();
  return <SectionListPage section="stages" />;
}