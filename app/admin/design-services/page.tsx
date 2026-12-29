import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function DesignServicesPage() {
  await requireAdmin();
  return <SectionListPage section="services" />;
}