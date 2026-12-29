"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, Pencil, Plus } from "lucide-react";
import { panel, primary, useAdminWorkspace } from "./AdminWorkspace";

export function AdminOverview() {
  const { content, unreadCount, busy } = useAdminWorkspace();
  const { projects, home, stages } = content;
  const visible = projects.filter((item) => item.published).length;
  const shortcuts = [
    { href: "/admin/home", title: "Home page", image: home.hero.poster },
    { href: "/admin/journey", title: "Journey slides", image: stages[2].image },
    { href: "/admin/design-services", title: "Design services", image: content.services[1].image },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <Link href="/admin/showcase/new/edit" className={primary} aria-disabled={busy}>
          <Plus size={18} /> Add item
        </Link>
      </div>
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Website sections">
        {shortcuts.map(({ href, title, image }) => (
          <Link key={href} href={href} className="group relative isolate flex h-28 items-end overflow-hidden rounded-xl bg-[#111c30] p-4 text-white sm:aspect-[1.6/1] sm:h-auto sm:min-h-36 sm:p-5 xl:aspect-[2.1/1]">
            <Image src={image} alt="" fill unoptimized className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#091324]/95 via-[#091324]/25 to-transparent" />
            <span className="relative flex w-full items-center justify-between gap-2 text-base font-bold xl:text-lg">
              {title} <ArrowUpRight size={20} className="shrink-0" />
            </span>
          </Link>
        ))}
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe8e5] px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight">Showcase items</h2>
              <p className="mt-1 text-xs text-[#596479]">{visible} of {projects.length} visible</p>
            </div>
            <Link href="/admin/showcase" className="flex items-center gap-2 text-sm font-semibold text-[#b5232e] hover:underline">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <ul className="divide-y divide-[#ebe8e5]">
            {projects.slice(-4).reverse().map((item) => (
              <li key={item.id}>
                <Link href={`/admin/showcase/${item.id}/edit`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#faf9f7] sm:px-6">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-md">
                    <Image src={item.image} alt="" fill unoptimized className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.title}</span>
                    <span className="mt-1 block truncate text-xs text-[#596479]">{item.meta}</span>
                  </span>
                  {!item.published && <span className="text-xs text-[#596479]">Hidden</span>}
                  <Pencil size={16} className="shrink-0 text-[#596479]" />
                </Link>
              </li>
            ))}
          </ul>
          {!projects.length && <p className="p-6 text-sm text-[#596479]">Add your first showcase item.</p>}
        </section>
        <div className="space-y-5">
          <Link href="/admin/messages" className={panel + " flex items-center gap-4 p-5 hover:border-[#c5beb8]"}>
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#faeeed] text-[#b5232e]"><Mail size={21} /></span>
            <span className="flex-1">
              <span className="block text-base font-bold">Let&apos;s Discuss</span>
              <span className="mt-1 block text-sm text-[#596479]">
                {unreadCount === null ? "Open inbox" : `${unreadCount} unread message${unreadCount === 1 ? "" : "s"}`}
              </span>
            </span>
            <ArrowRight size={18} />
          </Link>
          <section className={panel + " px-5 py-2"}>
            {[
              ["Showcase page", "/admin/showcase-page"],
              ["Expertise", "/admin/expertise"],
              ["FAQs", "/admin/faqs"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="flex items-center justify-between border-b border-[#ebe8e5] py-4 text-sm font-semibold last:border-none hover:text-[#b5232e]">
                {label} <ArrowRight size={16} />
              </Link>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
