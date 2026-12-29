import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function BrandsPage() {
  await requireAdmin();
  return <SectionListPage section="brands" />;
}