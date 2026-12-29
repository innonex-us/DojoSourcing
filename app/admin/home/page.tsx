import { requireAdmin } from "../guard";
import { SectionListPage } from "../SectionListPage";

export default async function HomePage() {
  await requireAdmin();
  return <SectionListPage section="home" />;
}