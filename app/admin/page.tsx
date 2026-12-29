import type { Metadata } from "next";
import { Suspense } from "react";
import { authenticatedOwner, configured, readOwner } from "../lib/admin";
import { AdminOverview } from "./AdminOverview";
import { AdminDashboard } from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Super admin",
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin" },
};

async function AdminAccess() {
  if (!configured) {
    return <main className="p-8">Admin access requires a secure origin and session secret.</main>;
  }
  const owner = await authenticatedOwner();
  if (!owner) {
    return <AdminDashboard setup={!(await readOwner())} />;
  }
  return <AdminOverview />;
}

export default function AdminPage() {
  return <Suspense fallback={<main className="p-8">Checking access…</main>}><AdminAccess /></Suspense>;
}
