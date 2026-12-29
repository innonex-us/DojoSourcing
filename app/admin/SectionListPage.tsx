"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { primary, useAdminWorkspace } from "./AdminWorkspace";
import { SectionList } from "./SectionList";
import { sectionRoutes, type AdminSection } from "./admin-data";

export function SectionListPage({ section }: { section: AdminSection }) {
  const { content, busy } = useAdminWorkspace();
  const route = sectionRoutes[section];
  const isCatalog = section === "projects";

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{route.title}</h1>
          {isCatalog && (
            <p className="mt-2 text-sm text-[#596479]">
              {content.projects.length} items · {content.projects.filter((item) => item.published).length} visible
            </p>
          )}
        </div>
        {(isCatalog || section === "faqs") && (
          <Link href={`/admin/${route.slug}/new/edit`} className={primary} aria-disabled={busy}>
            <Plus size={18} /> {isCatalog ? "Add item" : "Add FAQ"}
          </Link>
        )}
      </div>
      <SectionList section={section} />
    </>
  );
}
