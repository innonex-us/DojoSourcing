import { authenticatedOwner } from "../lib/admin";
import { readContent } from "../lib/storage";
import { AdminWorkspace } from "./AdminWorkspace";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!(await authenticatedOwner())) return children;
  const { content, revision } = await readContent();
  return <AdminWorkspace initial={content} revision={revision}>{children}</AdminWorkspace>;
}
