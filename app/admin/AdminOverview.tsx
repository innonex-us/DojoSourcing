"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Mail, Pencil, Plus } from "lucide-react";
import { adminRequest, panel, primary, useAdminWorkspace } from "./AdminWorkspace";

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
      <OverviewCharts />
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
              ["Gallery", "/admin/gallery"],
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

const categories = [
  { key: "design", label: "Design", color: "bg-[#c6232d]" },
  { key: "production", label: "Production", color: "bg-[#364c69]" },
  { key: "logistics", label: "Logistics", color: "bg-[#bc8354]" },
];

function OverviewCharts() {
  const { content } = useAdminWorkspace();
  const [days, setDays] = useState(7);
  const [dates, setDates] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    adminRequest("/api/admin/messages", { cache: "no-store", signal: controller.signal })
      .then(({ messages }) => setDates(messages.map((message: { receivedAt: string }) => message.receivedAt)))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const today = new Date();
  const counts = new Map<string, number>();
  for (const date of dates ?? []) {
    const key = new Date(date).toDateString();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const history = Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + index + 1);
    return {
      date: date.toLocaleDateString(undefined, { day: "numeric", month: "short" }),
      count: counts.get(date.toDateString()) ?? 0,
    };
  });
  const total = history.reduce((sum, item) => sum + item.count, 0);
  const peak = Math.max(1, ...history.map((item) => item.count));
  const visible = content.projects.filter((item) => item.published);
  const bars = categories.map((category) => ({
    ...category,
    count: visible.filter((item) => item.category === category.key).length,
  }));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <section className={panel + " min-w-0 p-5 sm:p-6"} aria-label="Inquiry history">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Inquiries</h2>
            <p className="mt-1 text-xs text-[#596479]" aria-live="polite">
              {failed ? "Couldn’t load inquiries." : dates ? `${total} received in the last ${days} days` : "Loading inquiries…"}
            </p>
          </div>
          <select
            className="rounded-md border border-[#dedad6] bg-white px-3 py-2 text-xs font-semibold"
            aria-label="Inquiry date range"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          >
            {[7, 14, 30].map((value) => <option key={value} value={value}>Last {value} days</option>)}
          </select>
        </div>
        {dates && (
          <div className="mt-5">
            <div className="relative flex h-32 items-end border-b border-[#d9dce2]">
              <div className="absolute inset-x-0 top-0 border-t border-dashed border-[#e6e8ed]" />
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#e6e8ed]" />
              {total > 0 && (
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${days} 100`}
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                >
                  <polyline
                    points={history.map(({ count }, i) => `${i + 0.5},${100 - count / peak * 85}`).join(" ")}
                    fill="none" stroke="#b5232e" strokeWidth="2" vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
              {history.map(({ date, count }) => (
                <div key={date} className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
                  title={`${date} · ${count} inquiries`}>
                  <span className="sr-only">{date}, {count} inquiries</span>
                  {count > 0 && (
                    <span style={{ height: `${count / peak * 85}%` }}
                      className="relative w-2/3 max-w-10 rounded-t bg-[#c6232d]/15 transition-colors group-hover:bg-[#c6232d]/30">
                      <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#b5232e]" />
                      <span className={`absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold ${days > 14 ? "hidden group-hover:block" : ""}`}>{count}</span>
                    </span>
                  )}
                </div>
              ))}
              {total === 0 && (
                <p className="absolute inset-0 grid place-items-center text-sm text-[#596479]">No inquiries in this period</p>
              )}
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-medium text-[#596479]">
              <span>{history[0].date}</span>
              <span>{history[Math.floor(days / 2)].date}</span>
              <span>Today</span>
            </div>
          </div>
        )}
      </section>
      <section className={panel + " p-5 sm:p-6"} aria-label="Showcase categories">
        <h2 className="text-lg font-bold tracking-tight">Showcase by category</h2>
        <p className="mt-1 text-xs text-[#596479]">{visible.length} visible items</p>
        <dl className="mt-6 space-y-4">
          {bars.map(({ key, label, count, color }) => (
            <div key={key}>
              <div className="flex items-center justify-between text-sm font-semibold">
                <dt>{label}</dt>
                <dd>{count}</dd>
              </div>
              <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-[#eeebe8]">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${count / Math.max(visible.length, 1) * 100}%` }} />
              </div>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
