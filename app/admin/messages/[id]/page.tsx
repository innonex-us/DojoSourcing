import { requireAdmin } from "../../guard";
import { MessageDetailPage } from "../MessageDetailPage";

export default async function MessageDetailPageRoute({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  return <MessageDetailPage params={params} />;
}