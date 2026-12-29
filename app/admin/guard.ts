import { redirect } from "next/navigation";
import { authenticatedOwner } from "../lib/admin";

export async function requireAdmin() {
  if (!(await authenticatedOwner())) redirect("/admin");
}
