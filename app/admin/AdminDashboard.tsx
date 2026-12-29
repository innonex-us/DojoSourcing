"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Fingerprint,
  House,
  Images,
  LayoutList,
  LogOut,
  Menu,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Settings2,
  Shirt,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { SiteContent } from "../lib/content";

type Project = SiteContent["projects"][number];
type HomeKey = keyof SiteContent["home"];
type Section = "projects" | "home" | "stages" | "services" | "faqs" | "showcase" | "expertise";
type Selection = { section: Section; index: number };
type Fields = Record<string, string | boolean>;

const navigation = [
  { key: "projects", title: "Showcase", icon: Shirt },
  { key: "showcase", title: "Showcase page", icon: Settings2 },
  { key: "expertise", title: "Expertise", icon: LayoutList },
  { key: "home", title: "Home page", icon: House },
  { key: "stages", title: "Journey slides", icon: Images },
  { key: "services", title: "Design services", icon: Pencil },
  { key: "faqs", title: "FAQs", icon: MessageSquareText },
] as const;

const homeSections: { key: HomeKey; title: string }[] = [
  { key: "hero", title: "Hero" },
  { key: "experience", title: "Experience" },
  { key: "estimator", title: "Run estimator" },
  { key: "faq", title: "FAQ heading" },
  { key: "contact", title: "Contact" },
  { key: "overview", title: "Company overview" },
  { key: "footer", title: "Footer" },
];

const categories = { design: "Design", production: "Production", logistics: "Logistics" };
const labels: Record<string, string> = {
  title: "Title",
  meta: "Subtitle",
  category: "Category",
  moq: "Minimum order",
  gsm: "Fabric / GSM",
  qc: "Quality control",
  freight: "Freight",
  summary: "Description",
  body: "Description",
  email: "Contact email",
  alt: "Image description",
  eyebrow: "Intro label",
  journeyButton: "Journey button",
  showcaseButton: "Showcase button",
  formTitle: "Form heading",
  tag: "Navigation label",
  label: "Label",
  lede: "Intro text",
  sectionTitle: "Secondary heading",
  sectionBody: "Secondary text",
  blurb: "Description",
  bullet: "Highlight",
  projectsTitle: "Items heading",
  expertiseTitle: "Expertise heading",
  published: "Visible on the showcase",
};

const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#c6232d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a71d26] disabled:opacity-50";
const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#dbd8d4] bg-white px-3 py-2 text-sm font-semibold text-[#263145] hover:bg-[#f3f1ee] disabled:opacity-40";
const iconButton =
  "inline-grid size-9 shrink-0 place-items-center rounded-md text-[#4b5667] hover:bg-[#eeebe8] hover:text-[#172135] disabled:opacity-30";
const input =
  "w-full min-w-0 rounded-lg border border-[#d4d5d8] bg-white px-3 py-2.5 text-sm font-medium text-[#182235] placeholder:text-[#747c87]";
const panel = "rounded-xl border border-[#e3dfdc] bg-white";

async function request(url: string, options: RequestInit) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  if (response.status === 409)
    throw new Error("Another session published changes. Reload to see the latest version.");
  if (!response.ok || !data) throw new Error(data?.error || "The request failed. Try again.");
  return data;
}

function auth(action: string, data: object = {}) {
  return request("/api/admin/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
}

function SignIn({ setup }: { setup: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    setBusy(true);
    setError("");
    try {
      const { options } = await auth("options", { code });
      const response = setup
        ? await startRegistration({ optionsJSON: options })
        : await startAuthentication({ optionsJSON: options });
      await auth("verify", { response });
      window.location.reload();
    } catch (error) {
      setError(
        error instanceof Error && error.name !== "NotAllowedError"
          ? error.message
          : "Passkey verification was cancelled. Try again.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-[#111c30] px-5 py-12 text-[#182235]">
      <form onSubmit={signIn} className="w-full max-w-md rounded-2xl bg-[#faf8f6] p-7 shadow-2xl sm:p-10">
        <Image src="/logo.svg" alt="Dojo" width={142} height={40} priority className="h-auto w-36" />
        <h1 className="mt-10 text-2xl font-bold tracking-tight">
          {setup ? "Set up super admin" : "Admin sign in"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#566174]">
          {setup
            ? "Enter your one-time setup code and register a passkey on this device."
            : "Use your registered passkey to manage Dojo’s website."}
        </p>
        {setup && (
          <label className="mt-6 grid gap-2 text-sm font-semibold">
            Setup code
            <input
              className={input}
              name="code"
              type="password"
              autoComplete="off"
              required
              disabled={busy}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-[#ac2027]">
            {error}
          </p>
        )}
        <button className={primary + " mt-7 w-full"} disabled={busy}>
          <Fingerprint size={20} />
          {busy ? "Verifying…" : setup ? "Create passkey" : "Sign in with passkey"}
        </button>
        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#49546a] hover:text-[#b5232e]"
        >
          <ArrowLeft size={16} /> Back to website
        </Link>
      </form>
    </main>
  );
}

function Sidebar({ section, select }: { section: Section; select: (key: Section) => void }) {
  return (
    <div className="flex min-h-full flex-col bg-[#111c30] px-5 text-white">
      <div className="flex h-20 items-center gap-3">
        <Image src="/favicon.svg" alt="" width={36} height={36} className="rounded-lg" />
        <span className="text-xl font-bold tracking-tight">Dojo Admin</span>
      </div>
      <nav aria-label="Content management" className="mt-5 flex-1">
        {navigation.map(({ key, title, icon: Icon }) => (
          <div key={key}>
            {(key === "projects" || key === "home") && (
              <p className="mb-3 mt-6 px-3 text-[11px] font-semibold uppercase tracking-[.15em] text-[#a5b3ca]">
                {key === "projects" ? "Product catalog" : "Website content"}
              </p>
            )}
            <button
              type="button"
              onClick={() => select(key)}
              aria-current={section === key ? "page" : undefined}
              className="mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-[#cbd4e4] hover:bg-white/5 aria-[current=page]:bg-[#28354c] aria-[current=page]:font-semibold aria-[current=page]:text-white"
            >
              <Icon size={18} className={section === key ? "text-[#ff7b7f]" : ""} />
              {title}
            </button>
          </div>
        ))}
      </nav>
      <div className="mb-6 mt-12 border-t border-white/15 pt-5 text-sm font-semibold">
        <div className="flex items-center gap-3">
          <Fingerprint size={21} /> Super admin
        </div>
      </div>
    </div>
  );
}

function ImageField({
  value,
  options,
  onChange,
  onBusy,
}: {
  value: string;
  options: string[];
  onChange: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  async function upload(file: File) {
    setError("");
    if (file.size > 4_500_000) {
      setError("Choose an image up to 4.5 MB.");
      return;
    }
    setUploading(true);
    onBusy(true);
    try {
      const { url } = await request("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      onChange(url);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
      onBusy(false);
    }
  }
  return (
    <div className="col-span-full grid gap-4 rounded-xl border border-[#e3dfdc] bg-[#f8f7f5] p-4 sm:grid-cols-[minmax(0,200px)_1fr]">
      <div className="relative min-h-32 overflow-hidden rounded-md bg-[#e9e5e2]">
        {value && <Image src={value} alt="Selected image" fill unoptimized className="object-contain" />}
      </div>
      <div className="min-w-0">
        <label className="grid gap-2 text-sm font-semibold">
          Image
          <select required className={input} value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">Select existing image</option>
            {options.map((url) => (
              <option key={url} value={url}>
                {url.split("/").pop()}
              </option>
            ))}
          </select>
        </label>
        <label className={secondary + " mt-3 cursor-pointer focus-within:outline-2"}>
          <Upload size={16} /> {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            disabled={uploading}
            className="sr-only"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }}
          />
        </label>
        <p className="mt-2 text-xs text-[#596479]">JPEG, PNG or WebP up to 4.5 MB</p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-[#ac2027]">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

function Editor({
  fields,
  options,
  onChange,
  onBusy,
}: {
  fields: Fields;
  options: string[];
  onChange: (key: string, value: string | boolean) => void;
  onBusy: (busy: boolean) => void;
}) {
  return (
    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {Object.entries(fields).map(([key, value]) => {
        if (key === "id" || key === "mode") return null;
        if (key === "image" || key === "poster") {
          return (
            <ImageField
              key={key}
              value={String(value)}
              options={options}
              onChange={(url) => onChange(key, url)}
              onBusy={onBusy}
            />
          );
        }
        if (typeof value === "boolean") {
          return (
            <label key={key} className="col-span-full flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={value}
                onChange={(event) => onChange(key, event.target.checked)}
                className="size-4 accent-[#c6232d]"
              />
              {labels[key]}
            </label>
          );
        }
        const long = ["body", "summary", "blurb", "sectionBody"].includes(key);
        return (
          <label key={key} className={"grid gap-2 text-sm font-semibold " + (long ? "col-span-full" : "")}>
            {labels[key] ?? key}
            {key === "category" ? (
              <select className={input} value={value} onChange={(event) => onChange(key, event.target.value)}>
                {Object.entries(categories).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            ) : long ? (
              <textarea
                className={input + " min-h-28 resize-y leading-6"}
                rows={5}
                required
                maxLength={3000}
                value={value}
                onChange={(event) => onChange(key, event.target.value)}
              />
            ) : (
              <input
                className={input}
                type={key === "email" ? "email" : "text"}
                required
                maxLength={200}
                pattern=".*\\S.*"
                value={value}
                onChange={(event) => onChange(key, event.target.value)}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}

function editorFields(content: SiteContent, { section, index }: Selection): Fields {
  if (section === "home") return content.home[homeSections[index].key];
  if (section === "showcase") return content.showcase;
  if (section === "projects" && index === -1) {
    return {
      id: crypto.randomUUID(),
      title: "",
      category: "design",
      image: "",
      meta: "",
      summary: "",
      moq: "",
      gsm: "",
      qc: "",
      freight: "",
      published: true,
    };
  }
  if (section === "faqs" && index === -1) return { title: "", body: "" };
  const fields = content[section][index];
  if (section !== "stages") return fields;
  const stage = content.stages[index];
  if (stage.id === "design-innovation") return { tag: stage.tag, title: stage.title };
  if (stage.id === "ready-to-ship") return stage;
  return { tag: stage.tag, title: stage.title, image: stage.image, alt: stage.alt, body: stage.body };
}

function applyEdit(content: SiteContent, { section, index }: Selection, fields: Fields) {
  const updated = structuredClone(content);
  if (section === "home") {
    Object.assign(updated.home[homeSections[index].key], fields);
  } else if (section === "showcase") {
    Object.assign(updated.showcase, fields);
  } else if (index === -1) {
    if (section === "projects") updated.projects.push(fields as Project);
    if (section === "faqs") updated.faqs.push(fields as SiteContent["faqs"][number]);
  } else {
    Object.assign(updated[section][index], fields);
  }
  return updated;
}

function imageOptions(content: SiteContent, initial: SiteContent) {
  const all = [initial, content].flatMap((item) => [
    item.home.hero.poster,
    ...item.projects.map((project) => project.image),
    ...item.stages.map((stage) => stage.image),
    ...item.services.map((service) => service.image),
    ...item.expertise.map((entry) => entry.image),
  ]);
  return [...new Set(all.filter(Boolean))];
}

function EditDialog({
  selection,
  content,
  options,
  close,
  save,
}: {
  selection: Selection;
  content: SiteContent;
  options: string[];
  close: () => void;
  save: (value: SiteContent) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [original] = useState(() => editorFields(content, selection));
  const [fields, setFields] = useState(original);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { section, index } = selection;
  const name =
    section === "home" ? homeSections[index].title : navigation.find((item) => item.key === section)?.title;
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);

  function cancel() {
    if (busy) return;
    if (fields !== original && !window.confirm("Discard edits to this item?")) return;
    close();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Object.values(fields).some((value) => typeof value === "string" && !value.trim())) {
      setError("Complete all fields before saving.");
      return;
    }
    save(applyEdit(content, selection, fields));
    close();
  }

  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
      aria-labelledby="editor-title"
      className="m-auto max-h-[92svh] w-[min(94vw,740px)] max-w-none rounded-xl bg-white text-[#182235] shadow-2xl backdrop:bg-[#111c30]/60"
    >
      <form onSubmit={submit}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e3dfdc] bg-white px-5 py-4 sm:px-7">
          <h2 className="text-lg font-bold" id="editor-title">
            {index === -1 ? (section === "projects" ? "Add item" : "Add FAQ") : "Edit " + name}
          </h2>
          <button
            type="button"
            aria-label="Close editor"
            className={iconButton}
            disabled={busy}
            onClick={cancel}
          >
            <X size={20} />
          </button>
        </div>
        <fieldset disabled={busy} className="min-w-0 p-5 sm:p-7">
          <Editor
            fields={fields}
            onBusy={setBusy}
            options={
              fields.image
                ? [...new Set([...options, String(fields.image)])]
                : fields.poster
                  ? [...new Set([...options, String(fields.poster)])]
                  : options
            }
            onChange={(key, value) => setFields((current) => ({ ...current, [key]: value }))}
          />
          {error && (
            <p role="alert" className="mt-4 text-sm text-[#ac2027]">
              {error}
            </p>
          )}
        </fieldset>
        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-[#e3dfdc] bg-white px-5 py-4 sm:px-7">
          <button type="button" disabled={busy} className={secondary} onClick={cancel}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className={primary}>
            Save changes
          </button>
        </div>
      </form>
    </dialog>
  );
}

function rowsFor(
  section: Section,
  content: SiteContent,
): { title: string; detail: string; image?: string }[] {
  if (section === "home") {
    return homeSections.map(({ key, title }) => {
      const entry = content.home[key];
      return {
        title,
        detail: "title" in entry ? entry.title : entry.body,
        image: key === "hero" ? content.home.hero.poster : undefined,
      };
    });
  }
  if (section === "showcase")
    return [{ title: "Showcase headings", detail: content.showcase.title, image: undefined }];
  return content[section].map((item) => ({
    title: "title" in item ? item.title : item.label,
    detail: "meta" in item ? item.meta : "blurb" in item ? item.blurb : item.body,
    image: "image" in item ? item.image : undefined,
  }));
}

function Workspace({ initial, revision }: { initial: SiteContent; revision: string }) {
  const [content, setContent] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [version, setVersion] = useState(revision);
  const [section, setSection] = useState<Section>("projects");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const dirty = JSON.stringify(content) !== JSON.stringify(saved);
  const title = navigation.find((item) => item.key === section)?.title;
  const isCatalog = section === "projects";
  const editableList = section === "projects" || section === "faqs";
  const rows = rowsFor(section, content);
  const matches = rows
    .map((row, index) => ({ ...row, index }))
    .filter(
      (row) =>
        !isCatalog ||
        ((category === "all" || content.projects[row.index].category === category) &&
          (row.title + " " + row.detail).toLowerCase().includes(search.toLowerCase().trim())),
    );

  useEffect(() => {
    if (!dirty && !selection) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, selection]);

  function navigate(key: Section) {
    drawer.current?.close();
    setSection(key);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function change(updated: SiteContent) {
    setContent(updated);
    setError("");
    setMessage("");
  }

  function reorder(index: number, direction: -1 | 1) {
    const updated = structuredClone(content);
    const list = section === "projects" ? updated.projects : updated.faqs;
    const next = index + direction;
    [list[index], list[next]] = [list[next], list[index]];
    change(updated);
  }

  function remove(index: number) {
    if (!window.confirm("Delete “" + rows[index].title + "”? This change takes effect when you publish."))
      return;
    const updated = structuredClone(content);
    if (section === "projects") updated.projects.splice(index, 1);
    if (section === "faqs") updated.faqs.splice(index, 1);
    change(updated);
  }

  async function publish() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await request("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, revision: version }),
      });
      setVersion(data.revision);
      setSaved(content);
      setMessage("Changes published.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to publish.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (dirty && !window.confirm("Sign out and discard unpublished changes?")) return;
    setBusy(true);
    try {
      await auth("logout");
      window.location.reload();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign out.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-svh bg-[#f7f5f2] text-[#182235] [&_a:focus-visible]:outline-2 [&_button:focus-visible]:outline-2 [&_input:focus-visible]:outline-2 [&_select:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-2">
      <aside className="fixed inset-y-0 left-0 hidden w-60 overflow-y-auto bg-[#111c30] lg:block xl:w-64">
        <Sidebar section={section} select={navigate} />
      </aside>
      <dialog
        ref={drawer}
        aria-label="Admin navigation"
        className="m-0 h-dvh max-h-none w-72 max-w-[90vw] bg-[#111c30] backdrop:bg-[#111c30]/60 lg:hidden"
      >
        <button
          type="button"
          className="absolute top-6 right-4 text-white"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        <Sidebar section={section} select={navigate} />
      </dialog>
      <div className="lg:ml-60 xl:ml-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#e3dfdc] bg-white px-4 sm:px-8 lg:h-20">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => drawer.current?.showModal()}
              aria-label="Open navigation"
              className={iconButton + " lg:hidden"}
            >
              <Menu size={21} />
            </button>
            <span className="hidden text-sm font-medium text-[#657183] sm:inline">Admin</span>
            <ChevronRight size={15} className="hidden text-[#8993a0] sm:block" />
            <span className="text-sm font-bold">{title}</span>
          </div>
          <nav
            aria-label="Site links"
            className="flex items-center gap-3 text-xs font-semibold sm:gap-6 sm:text-sm"
          >
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-[#b5232e]"
            >
              Home <ArrowUpRight size={15} />
            </a>
            <a
              href="/showcase"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 hover:text-[#b5232e] sm:flex"
            >
              Showcase <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              aria-label="Sign out"
              onClick={logout}
              disabled={busy}
              className="flex items-center gap-2 border-l border-[#ddd] pl-3 hover:text-[#b5232e] sm:pl-5"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </nav>
        </header>
        <main className="mx-auto max-w-[1280px] p-4 sm:p-8 xl:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
              {isCatalog && (
                <p className="mt-2 text-sm text-[#596479]">
                  {content.projects.length} items · {content.projects.filter((item) => item.published).length}{" "}
                  visible
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {editableList && (
                <button
                  type="button"
                  className={secondary}
                  disabled={busy}
                  onClick={() => setSelection({ section, index: -1 })}
                >
                  <Plus size={17} /> {isCatalog ? "Add item" : "Add FAQ"}
                </button>
              )}
              <button type="button" className={primary} onClick={publish} disabled={!dirty || busy}>
                <Check size={17} /> {busy ? "Please wait…" : "Publish changes"}
              </button>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-4 text-sm" role="status">
            {dirty && <span className="font-semibold text-[#8d451e]">Unpublished changes</span>}
            {message && <span className="font-medium text-[#14704e]">{message}</span>}
            {error && (
              <p role="alert" className="font-medium text-[#ac2027]">
                {error}
              </p>
            )}
          </div>
          <div className={panel}>
            {isCatalog && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3dfdc] p-4 sm:px-6">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute top-3 left-3 text-[#788293]" size={18} />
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
                  className={input + " sm:w-auto"}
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
                {matches.map(({ title, detail, image, index }) => {
                  const project = isCatalog ? content.projects[index] : null;
                  const edit = () => setSelection({ section, index });
                  return (
                    <li
                      key={project?.id ?? index}
                      className="flex flex-wrap items-center gap-3 px-4 py-4 sm:flex-nowrap sm:gap-5 sm:px-6"
                    >
                      {image && (
                        <button
                          type="button"
                          aria-label={"Edit image for " + title}
                          onClick={edit}
                          className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#f1ece9] sm:size-20"
                        >
                          <Image src={image} alt="" fill unoptimized className="object-cover" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={edit}
                        className="min-w-0 flex-1 text-left hover:text-[#b5232e]"
                      >
                        <span className="block break-words text-sm font-bold">{title}</span>
                        <span className="mt-1 block truncate text-xs font-medium text-[#596479]">
                          {detail}
                        </span>
                      </button>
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
                            onClick={() => {
                              const updated = structuredClone(content);
                              updated.projects[index].published = !project.published;
                              change(updated);
                            }}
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
                              aria-label={"Move up " + title}
                              disabled={index === 0}
                              onClick={() => reorder(index, -1)}
                            >
                              <ArrowUp size={17} />
                            </button>
                            <button
                              type="button"
                              className={iconButton}
                              aria-label={"Move down " + title}
                              disabled={index === rows.length - 1}
                              onClick={() => reorder(index, 1)}
                            >
                              <ArrowDown size={17} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={edit}
                          className={iconButton}
                          aria-label={"Edit " + title}
                        >
                          <Pencil size={17} />
                        </button>
                        {editableList && (
                          <button
                            type="button"
                            className={iconButton + " hover:text-[#b5232e]"}
                            aria-label={"Delete " + title}
                            onClick={() => remove(index)}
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
        </main>
      </div>
      {selection && (
        <EditDialog
          selection={selection}
          close={() => setSelection(null)}
          content={content}
          options={imageOptions(content, initial)}
          save={change}
        />
      )}
    </div>
  );
}

export function AdminDashboard({
  initial,
  revision,
  setup,
}: {
  initial: SiteContent | null;
  revision: string;
  setup: boolean;
}) {
  return initial ? <Workspace initial={initial} revision={revision} /> : <SignIn setup={setup} />;
}
