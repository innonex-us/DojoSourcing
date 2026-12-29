import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function OverviewServicesPage() {
  await requireAdmin();
  return <SectionListPage section="overviewServices" />;
}