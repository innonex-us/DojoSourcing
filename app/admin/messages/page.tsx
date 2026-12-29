import { requireAdmin } from "../guard";
import { MessagesPage } from "./MessagesPage";

export default async function MessagesPageRoute() {
  await requireAdmin();
  return <MessagesPage />;
}