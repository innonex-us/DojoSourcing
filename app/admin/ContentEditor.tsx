"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, ImagePlus, Upload, X } from "lucide-react";
import { input, panel, primary, secondary, useAdminWorkspace } from "./AdminWorkspace";
import {
  applyEditorFields, editorFields, fieldLabels, imageOptions, pathForSection,
  rowsForSection, sectionRoutes, type AdminSection,
} from "./admin-data";

function ImagePicker({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const { content, initial } = useAdminWorkspace();
  const picker = useRef<HTMLDialogElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    if (file.size > 4_500_000) {
      setError("Choose an image up to 4.5 MB.");
      return;
    }
    setUploading(true);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: file });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || "Upload failed.");
      onChange(result.url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative flex aspect-[2/1] items-center justify-center overflow-hidden rounded-lg bg-[#f1ece9] lg:aspect-[4/3]">
        {value ? <Image src={value} alt="Selected image" fill unoptimized className="object-contain" /> :
          <ImagePlus size={32} className="text-[#818897]" />}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={uploading} className={secondary} onClick={() => picker.current?.showModal()}>
          <ImagePlus size={17} /> Browse
        </button>
        <label className={secondary + " cursor-pointer focus-within:ring-2"}>
          <Upload size={17} /> {uploading ? "Uploading…" : "Upload"}
          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }} />
        </label>
      </div>
      <p className="text-xs text-[#596479]">JPEG, PNG or WebP · Up to 4.5 MB</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <dialog ref={picker} aria-label="Choose image" className="m-auto max-h-[85svh] w-[92vw] max-w-2xl rounded-xl bg-white p-5 backdrop:bg-[#111c30]/60">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Choose image</h2>
          <button type="button" aria-label="Close image picker" onClick={() => picker.current?.close()}><X /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imageOptions(content, initial).map((url) => (
            <button type="button" key={url} aria-label={url.split("/").pop()} aria-pressed={url === value}
              onClick={() => { onChange(url); picker.current?.close(); }}
              className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#f1ece9] hover:ring-2 hover:ring-[#c6232d] aria-pressed:ring-2 aria-pressed:ring-[#c6232d]">
              <Image src={url} alt="" fill unoptimized className="object-contain" />
              {url === value && <Check className="absolute right-2 top-2 rounded-full bg-white p-1" />}
            </button>
          ))}
        </div>
      </dialog>
    </div>
  );
}

export function ContentEditor({ section, itemKey }: { section: AdminSection; itemKey: string }) {
  const { content, changeContent, busy, setEditorDirty } = useAdminWorkspace();
  const router = useRouter();
  const route = sectionRoutes[section];
  const path = pathForSection(section);
  const [original] = useState(() => editorFields(content, section, itemKey));
  const [fields, setFields] = useState(original);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(fields) !== JSON.stringify(original);
  useEffect(() => {
    setEditorDirty(dirty);
    return () => setEditorDirty(false);
  }, [dirty, setEditorDirty]);

  if (!fields) return <Link href={path}>Item unavailable. Return to {route.title}</Link>;
  const row = rowsForSection(content, section).find((item) => item.key === itemKey);
  const title = itemKey === "new" ? (section === "projects" ? "New showcase item" : "New FAQ") : row?.title;
  const imageField = "image" in fields ? "image" : "poster" in fields ? "poster" : null;
  function change(name: string, value: string | boolean) {
    setFields((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fields || Object.values(fields).some((value) => typeof value === "string" && !value.trim())) {
      setError("Complete all fields and choose an image where required.");
      return;
    }
    changeContent(applyEditorFields(content, section, itemKey, fields));
    setEditorDirty(false);
    router.push(path);
  }

  function cancel() {
    if (dirty && !window.confirm("Discard unsaved edits to this item?")) return;
    setEditorDirty(false);
    router.push(path);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-5xl">
      <button type="button" className="mb-4 flex items-center gap-2 text-sm font-medium text-[#596479]" onClick={cancel}>
        <ArrowLeft size={16} /> {route.title}
      </button>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight">{title}</h1>
        <div className="hidden sm:block">
          <button type="submit" className={primary} disabled={busy || !dirty}>Save changes</button>
        </div>
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
      <fieldset disabled={busy} className={`grid min-w-0 gap-5 ${imageField ? "lg:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
        <section className={panel + " grid min-w-0 content-start gap-5 p-5 sm:grid-cols-2 sm:p-6"}>
          {Object.entries(fields).map(([name, value]) => {
            if (["id", "mode", "image", "poster", "published"].includes(name)) return null;
            const long = ["body", "summary", "blurb", "sectionBody"].includes(name);
            const props = { className: input, required: true, value: String(value),
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(name, event.target.value) };
            return (
              <label key={name} className={"grid min-w-0 gap-2 text-sm font-semibold " + (long || name === "title" ? "sm:col-span-2" : "")}>
                {fieldLabels[name] ?? name}
                {name === "category" ? <select {...props}>
                  <option value="design">Design</option><option value="production">Production</option><option value="logistics">Logistics</option>
                </select> : long ? <textarea {...props} rows={6} maxLength={3000} /> :
                  <input {...props} maxLength={200} type={name === "email" ? "email" : "text"} />}
              </label>
            );
          })}
        </section>
        <aside className={imageField ? panel + " order-first self-start space-y-5 p-5 lg:order-none" : ""}>
          {imageField && <ImagePicker value={String(fields[imageField])} onChange={(url) => change(imageField, url)} />}
          {"published" in fields && <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={Boolean(fields.published)} onChange={(event) => change("published", event.target.checked)} className="size-4 accent-[#c6232d]" />
            {fieldLabels.published}
          </label>}
          <p className="text-xs leading-5 text-[#596479]">Save changes to your draft, then publish to update the website.</p>
        </aside>
      </fieldset>
      <div className="sticky bottom-0 z-10 -mx-4 mt-5 flex items-center gap-3 border-t border-[#e3dfdc] bg-white px-4 py-3 sm:hidden">
        <button type="button" className={secondary} onClick={cancel}>Cancel</button>
        <button type="submit" className={primary} disabled={busy || !dirty}>Save changes</button>
      </div>
    </form>
  );
}
