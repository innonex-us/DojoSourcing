"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  ChevronRight,
  House,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Shirt,
  Settings2,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SiteContent } from "../lib/content";
import { homeSections, sectionRoutes } from "./admin-data";

export const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#c6232d] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#a71d26] disabled:opacity-50";
export const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-[#dbd8d4] bg-white px-3 py-2 text-sm font-semibold text-[#263145] hover:bg-[#f3f1ee] disabled:opacity-40";
export const iconButton =
  "inline-grid size-9 shrink-0 place-items-center rounded-md text-[#4b5667] hover:bg-[#eeebe8] hover:text-[#172135] disabled:opacity-30";
export const panel = "rounded-xl border border-[#e3dfdc] bg-white shadow-[0_2px_5px_#17223805]";
export const input =
  "w-full min-w-0 rounded-md border border-[#d4d5d8] bg-white px-3 py-2.5 text-sm font-medium text-[#182235] placeholder:text-[#747c87] focus-visible:outline-2 focus-visible:outline-[#c6232d]";

type AdminContextValue = {
  content: SiteContent;
  initial: SiteContent;
  dirty: boolean;
  busy: boolean;
  error: string;
  notice: string;
  editorDirty: boolean;
  setEditorDirty: (dirty: boolean) => void;
  changeContent: (content: SiteContent) => void;
  publish: () => Promise<boolean>;
  signOut: () => Promise<void>;
  unreadCount: number | null;
  refreshUnread: () => Promise<void>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdminWorkspace() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("Admin workspace is unavailable.");
  return context;
}

async function request(url: string, options: RequestInit) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  if (response.status === 409) {
    throw new Error("Another session changed this content. Reload to see the latest version.");
  }
  if (!response.ok || !data) throw new Error(data?.error || "The request failed. Try again.");
  return data;
}

export function AdminWorkspace({
  initial,
  revision,
  children,
}: {
  initial: SiteContent;
  revision: string;
  children: ReactNode;
}) {
  const [content, setContent] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [version, setVersion] = useState(revision);
  const [busy, setBusy] = useState(false);
  const [editorDirty, setEditorDirty] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dirty = JSON.stringify(content) !== JSON.stringify(saved);
  const [unreadCount, setUnreadCount] = useState<number | null>(null);
  const refreshUnread = useCallback(() => {
    return request("/api/admin/messages?count=1", { cache: "no-store" }).then(
      (data) => setUnreadCount(data.unreadCount),
      () => setUnreadCount(null),
    );
  }, []);

  useEffect(() => {
    void refreshUnread();
    const timer = window.setInterval(refreshUnread, 60_000);
    window.addEventListener("focus", refreshUnread);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshUnread);
    };
  }, [refreshUnread]);

  useEffect(() => {
    if (!dirty && !editorDirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, editorDirty]);

  const changeContent = useCallback((updated: SiteContent) => {
    setContent(updated);
    setError("");
    setNotice("");
  }, []);

  const publish = useCallback(async () => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = await request("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, revision: version }),
      });
      setVersion(data.revision);
      setSaved(content);
      setNotice("Changes published.");
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to publish changes.");
      return false;
    } finally {
      setBusy(false);
    }
  }, [content, version]);

  const signOut = useCallback(async () => {
    if ((dirty || editorDirty) && !window.confirm("Sign out and discard unpublished changes?")) return;
    setBusy(true);
    setError("");
    try {
      await request("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      window.location.replace(new URL("/admin", window.location.origin).href);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign out.");
      setBusy(false);
    }
  }, [dirty, editorDirty]);

  const value = {
    content,
    initial,
    dirty,
    busy,
    error,
    notice,
    editorDirty,
    setEditorDirty,
    changeContent,
    publish,
    signOut,
    unreadCount,
    refreshUnread,
  };

  return (
    <AdminContext.Provider value={value}>
      <AdminFrame>{children}</AdminFrame>
    </AdminContext.Provider>
  );
}

const groups = [
  {
    label: "Home page",
    icon: House,
    links: [
      { label: "All sections", href: "/admin/home" },
      ...homeSections.map(({ key, title }) => ({ label: title, href: `/admin/home/${key}/edit` })),
      { label: sectionRoutes.brands.title, href: "/admin/brands" },
      { label: sectionRoutes.overviewServices.title, href: "/admin/overview-services" },
      { label: "Journey slides", href: "/admin/journey" },
      { label: "Design services", href: "/admin/design-services" },
      { label: "FAQs", href: "/admin/faqs" },
    ],
  },
  {
    label: "Showcase",
    icon: Shirt,
    links: [
      { label: "All items", href: "/admin/showcase" },
      { label: "Add item", href: "/admin/showcase/new/edit" },
      { label: "Showcase page", href: "/admin/showcase-page/settings/edit" },
      { label: "Expertise", href: "/admin/expertise" },
    ],
  },
];

function AdminSidebar({
  pathname, collapsed, onToggle, onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const { unreadCount } = useAdminWorkspace();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const linkClass = `flex h-11 items-center rounded-md text-[13px] font-medium text-[#c8d1df] transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-[#273449] aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_#ec4650] ${collapsed ? "justify-center" : "gap-3 px-4"}`;
  const current = (href: string) => pathname === href || pathname.startsWith(href + "/");
  return (
    <div className={`flex min-h-full flex-col bg-[#111c30] text-white ${collapsed ? "px-2" : "px-4"}`}>
      <div className={`flex h-[76px] shrink-0 items-center ${collapsed ? "justify-center" : "gap-3 px-2"}`}>
        <Image src="/favicon.svg" alt="" width={36} height={36} className="shrink-0 rounded-lg" />
        {!collapsed && <span className="text-lg font-bold tracking-tight">Dojo Admin</span>}
        {onToggle && !collapsed && (
          <button type="button" aria-label="Collapse sidebar" onClick={onToggle} className="ml-auto grid size-8 place-items-center text-[#b9c5d7] hover:text-white">
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>
      {collapsed && (
        <button type="button" aria-label="Expand sidebar" onClick={onToggle} className="mb-3 grid h-10 place-items-center text-[#b9c5d7] hover:text-white">
          <PanelLeftOpen size={18} />
        </button>
      )}
      <nav aria-label="Admin sections" className="flex-1 space-y-1 pt-3">
        <Link href="/admin" onClick={onNavigate} aria-current={pathname === "/admin" ? "page" : undefined} title="Overview" className={linkClass}>
          <LayoutDashboard size={18} /> {!collapsed && "Overview"}
        </Link>
        <Link href="/admin/messages" onClick={onNavigate} aria-current={current("/admin/messages") ? "page" : undefined} title="Let's Discuss" className={linkClass}>
          <MessageSquareText size={18} /> {!collapsed && "Let's Discuss"}
          {!collapsed && !!unreadCount && <span className="ml-auto rounded bg-[#c6232d] px-1.5 py-0.5 text-xs text-white">{unreadCount}</span>}
        </Link>
        <div className="my-4 border-t border-white/10" />
        {groups.map(({ label, icon: Icon, links }) => {
          const active = links.find(({ href }) => href === pathname) ??
            links.find(({ href }) => current(href));
          const open = !collapsed && (expanded[label] ?? Boolean(active));
          return (
            <div key={label}>
              <button
                type="button"
                aria-expanded={open}
                aria-label={label}
                title={label}
                onClick={() => {
                  if (collapsed) onToggle?.();
                  setExpanded((state) => ({ ...state, [label]: !open }));
                }}
                className={`w-full ${linkClass} ${active ? "bg-white/5 text-white" : ""}`}
              >
                <Icon size={18} />
                {!collapsed && <>
                  {label}
                  <ChevronDown size={16} className={`ml-auto transition-transform ${open ? "rotate-180" : ""}`} />
                </>}
              </button>
              {open && (
                <div className="my-1 ml-6 space-y-0.5 border-l border-white/15 pl-3">
                  {links.map(({ href, label: childLabel }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={onNavigate}
                      aria-current={active?.href === href ? "page" : undefined}
                      className="flex min-h-9 items-center rounded-md px-3 py-2 text-xs font-medium text-[#c8d1df] hover:bg-white/5 hover:text-white aria-[current=page]:bg-[#273449] aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_#ec4650]"
                    >
                      {childLabel}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div className="my-4 border-t border-white/10" />
        <Link href="/admin/gallery" onClick={onNavigate} aria-current={current("/admin/gallery") ? "page" : undefined} title="Gallery" className={linkClass}>
          <Images size={18} /> {!collapsed && "Gallery"}
        </Link>
        <Link href="/admin/settings" onClick={onNavigate} aria-current={current("/admin/settings") ? "page" : undefined} title="Admin settings" className={linkClass}>
          <Settings2 size={18} /> {!collapsed && "Admin settings"}
        </Link>
      </nav>
      <div className={`mt-10 flex items-center border-t border-white/15 py-6 text-xs font-semibold ${collapsed ? "justify-center" : "gap-3 px-3"}`}>
        <span className="grid size-8 place-items-center rounded-full bg-white/10">SA</span>
        {!collapsed && "Super admin"}
      </div>
    </div>
  );
}

function AdminTopbar({
  pathname,
  onMenu,
}: {
  pathname: string;
  onMenu: () => void;
}) {
  const { dirty, editorDirty, signOut, busy, unreadCount } = useAdminWorkspace();
  const [open, setOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: MouseEvent) {
      if (event.target instanceof Node && !notificationRef.current?.contains(event.target)) setOpen(false);
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [open]);

  const slug = pathname.split("/")[2];
  const routeTitles: Record<string, string> = {
    messages: "Let's Discuss",
    gallery: "Gallery",
    settings: "Admin settings",
  };
  const routeTitle = !slug ? "Overview" : routeTitles[slug] ??
    Object.values(sectionRoutes).find((route) => slug === route.slug)?.title ?? "Content";

  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-[#e3dfdc] bg-white px-4 sm:px-7 xl:px-10">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onMenu} aria-label="Open navigation" className={`${iconButton} lg:hidden`}>
          <Menu size={21} />
        </button>
        <span className="hidden text-sm font-medium text-[#657183] sm:inline">Admin</span>
        <ChevronRight size={15} className="hidden shrink-0 text-[#8993a0] sm:block" />
        <span className="truncate text-sm font-bold">{routeTitle}</span>
        {(dirty || editorDirty) && (
          <span className="hidden rounded-sm bg-[#f4eadc] px-2 py-1 text-[10px] font-bold text-[#80552c] sm:inline">
            Draft
          </span>
        )}
      </div>
      <nav aria-label="Admin actions" className="flex shrink-0 items-center gap-2 text-xs font-semibold sm:gap-4 sm:text-sm">
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread messages` : ""}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className={`${iconButton} relative`}
          >
            <Bell size={18} />
            {unreadCount !== null && unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-grid min-h-4 min-w-4 place-items-center rounded-full bg-[#c6232d] px-1 text-[9px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          {open && (
            <div className="absolute -right-10 top-11 w-64 rounded-lg border sm:right-0 border-[#dedad6] bg-white p-3 text-xs shadow-xl">
              {unreadCount === null ? (
                <p className="text-[#596479]">Notifications unavailable.</p>
              ) : unreadCount ? (
                <Link
                  href="/admin/messages"
                  onClick={() => setOpen(false)}
                  className="block font-semibold text-[#263145] hover:text-[#b5232e]"
                >
                  {unreadCount} unread message{unreadCount === 1 ? "" : "s"} in Let&apos;s Discuss
                </Link>
              ) : (
                <p className="text-[#596479]">No unread messages.</p>
              )}
            </div>
          )}
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1 hover:text-[#b5232e] sm:flex">
          Home <ArrowUpRight size={15} />
        </a>
        <a href="/showcase" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1 hover:text-[#b5232e] xl:flex">
          Showcase <ArrowUpRight size={15} />
        </a>
        <button
          type="button"
          aria-label="Sign out"
          onClick={() => void signOut()}
          disabled={busy}
          className="flex items-center gap-2 border-l border-[#ddd] pl-3 hover:text-[#b5232e] sm:pl-5"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </nav>
    </header>
  );
}

function AdminFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { editorDirty, dirty, publish, busy, error, notice } = useAdminWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  function guardNavigation(event: React.MouseEvent<HTMLDivElement>) {
    if (!editorDirty || !(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link || link.target === "_blank" || link.pathname === pathname) return;
    if (!window.confirm("Leave this form and discard unsaved changes?")) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  return (
    <div onClickCapture={guardNavigation} className="min-h-svh bg-[#f7f5f2] text-[#182235] [&_a:focus-visible]:outline-2 [&_button:focus-visible]:outline-2 [&_input:focus-visible]:outline-2 [&_select:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-2">
      <aside className={`fixed inset-y-0 left-0 z-10 hidden overflow-y-auto bg-[#111c30] lg:block ${collapsed ? "w-16" : "w-64"}`}>
        <AdminSidebar
          key={pathname}
          pathname={pathname}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
        />
      </aside>
      <dialog
        ref={drawer}
        aria-label="Admin navigation"
        className="m-0 h-dvh max-h-none w-72 max-w-[90vw] bg-[#111c30] backdrop:bg-[#111c30]/60 lg:hidden"
      >
        <button
          type="button"
          className="absolute right-4 top-5 z-10 text-white focus-visible:outline-2"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        <AdminSidebar
          key={pathname}
          pathname={pathname}
          collapsed={false}
          onNavigate={() => drawer.current?.close()}
        />
      </dialog>
      <div className={collapsed ? "lg:ml-16" : "lg:ml-64"}>
        <AdminTopbar pathname={pathname} onMenu={() => drawer.current?.showModal()} />
        <main className="mx-auto max-w-[1280px] p-4 sm:p-8 xl:p-10">
          {(error || notice) && (
            <p role={error ? "alert" : "status"} className={`mb-5 rounded-lg px-4 py-3 text-sm font-medium ${error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
              {error || notice}
            </p>
          )}
          {children}
          {dirty && !editorDirty && (
            <div className="sticky bottom-4 z-10 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#dccdb7] bg-[#fffaf2] px-4 py-3 shadow-md">
              <p className="text-xs font-semibold text-[#80552c]">Unpublished changes</p>
              <button type="button" className={primary} onClick={() => void publish()} disabled={busy}>
                {busy ? "Publishing…" : "Publish changes"}
              </button>
            </div>
          )}
          <span className="sr-only" aria-live="polite">
            {dirty ? "Unpublished content changes." : ""}
          </span>
        </main>
      </div>
    </div>
  );
}

export { request as adminRequest };
