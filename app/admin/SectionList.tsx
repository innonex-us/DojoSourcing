"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { useAdminWorkspace, panel, iconButton, input } from "./AdminWorkspace";
import { sectionRoutes, rowsForSection, type AdminSection } from "./admin-data";

interface SectionListProps {
  section: AdminSection;
}

export function SectionList({ section }: SectionListProps) {
  const { content, changeContent, busy } = useAdminWorkspace();
  const route = sectionRoutes[section];
  const isCatalog = section === "projects";
  const editableList = section === "projects" || section === "faqs";
  const rows = rowsForSection(content, section);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const categories = { design: "Design", production: "Production", logistics: "Logistics" };

  const matches = rows
    .map((row, index) => ({ ...row, index }))
    .filter(
      (row) =>
        !isCatalog ||
        ((category === "all" || content.projects[row.index].category === category) &&
          (row.title + " " + row.detail).toLowerCase().includes(search.toLowerCase().trim())),
    );

  function handleReorder(index: number, direction: -1 | 1) {
    const updated = structuredClone(content);
    const list = section === "projects" ? updated.projects : updated.faqs;
    const next = index + direction;
    [list[index], list[next]] = [list[next], list[index]];
    changeContent(updated);
  }

  function handleRemove(index: number) {
    if (!window.confirm("Delete \u201c" + rows[index].title + "\u201d? This change takes effect when you publish."))
      return;
    const updated = structuredClone(content);
    if (section === "projects") updated.projects.splice(index, 1);
    if (section === "faqs") updated.faqs.splice(index, 1);
    changeContent(updated);
  }

  function handleVisibilityToggle(index: number) {
    if (section !== "projects") return;
    const updated = structuredClone(content);
    updated.projects[index].published = !updated.projects[index].published;
    changeContent(updated);
  }

  return (
    <div className={panel + " overflow-hidden"}>
      {isCatalog && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3dfdc] p-4 sm:px-6">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute top-3 left-3 text-[#596479]" size={18} />
            <input
              aria-label="Search showcase"
              className={input + " pl-10"}
              type="search"
              placeholder="Search items"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            aria-label="Filter by category"
            className={input + " sm:w-auto sm:min-w-48"}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {Object.entries(categories).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}
      <fieldset disabled={busy} className="min-w-0">
        <ul className="divide-y divide-[#ebe8e5]">
          {matches.map(({ title, detail, image, index, key }) => {
            const project = isCatalog ? content.projects[index] : null;
            return (
              <li
                key={key}
                className="flex flex-wrap items-center gap-3 px-4 py-4 sm:flex-nowrap sm:gap-5 sm:px-6 hover:bg-[#faf9f7] transition-colors"
              >
                {image && (
                  <Link
                    href={`/admin/${route.slug}/${key}/edit`}
                    className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#f1ece9] sm:size-[72px]"
                    aria-label={"Edit image for " + title}
                  >
                    <Image src={image} alt="" fill unoptimized className="object-cover" />
                  </Link>
                )}
                <Link
                  href={`/admin/${route.slug}/${key}/edit`}
                  className="min-w-0 flex-1 text-left hover:text-[#b5232e]"
                >
                  <span className="block break-words text-sm font-semibold">{title}</span>
                  <span className="mt-1 block truncate text-xs font-medium text-[#596479]">{detail}</span>
                </Link>
                {project && (
                  <span className="hidden w-24 text-xs font-medium text-[#596479] xl:block">
                    {categories[project.category]}
                  </span>
                )}
                <div className="flex w-full shrink-0 items-center justify-end gap-1 sm:w-auto">
                  {project && (
                    <button
                      type="button"
                      aria-label={(project.published ? "Hide " : "Show ") + title}
                      onClick={() => handleVisibilityToggle(index)}
                      className={
                        "mr-auto flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold sm:mr-3 " +
                        (project.published
                          ? "bg-[#e6f5ed] text-[#146549]"
                          : "bg-[#f0efed] text-[#595f6a]")
                      }
                    >
                      {project.published ? <Eye size={15} /> : <EyeOff size={15} />}{" "}
                      {project.published ? "Visible" : "Hidden"}
                    </button>
                  )}
                  {editableList && (
                    <>
                      <button
                        type="button"
                        className={iconButton}
                        title="Move up"
                        aria-label={"Move up " + title}
                        disabled={index === 0}
                        onClick={() => handleReorder(index, -1)}
                      >
                        <ArrowUp size={17} />
                      </button>
                      <button
                        type="button"
                        className={iconButton}
                        title="Move down"
                        aria-label={"Move down " + title}
                        disabled={index === rows.length - 1}
                        onClick={() => handleReorder(index, 1)}
                      >
                        <ArrowDown size={17} />
                      </button>
                    </>
                  )}
                  <Link
                    href={`/admin/${route.slug}/${key}/edit`}
                    className={iconButton}
                    title="Edit"
                    aria-label={"Edit " + title}
                  >
                    <Pencil size={17} />
                  </Link>
                  {editableList && (
                    <button
                      type="button"
                      className={iconButton + " hover:text-[#b5232e]"}
                      title="Delete"
                      aria-label={"Delete " + title}
                      onClick={() => handleRemove(index)}
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {!matches.length && (
          <div className="p-12 text-center text-sm text-[#596479]">
            {rows.length
              ? "No items match your search."
              : isCatalog
                ? "Add your first showcase item."
                : "Add your first FAQ."}
          </div>
        )}
      </fieldset>
    </div>
  );
}
