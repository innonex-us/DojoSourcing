import type { Metadata } from "next";
import { Suspense } from "react";
import { authenticatedOwner, configured, readOwner } from "../lib/admin";
import { readContent } from "../lib/storage";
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
    return <AdminDashboard initial={null} revision="" setup={!(await readOwner())} />;
  }
  const { content, revision } = await readContent();
  return <AdminDashboard initial={content} revision={revision} setup={false} />;
}

export default function AdminPage() {
  return <Suspense fallback={<main className="p-8">Checking access…</main>}><AdminAccess /></Suspense>;
}
