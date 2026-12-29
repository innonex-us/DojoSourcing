"use client";

import { useState, type FormEvent } from "react";
import { AVATAR_TYPES, isAvatarType, MAX_AVATAR_BYTES } from "@/app/lib/avatar";

export default function AvatarUploadPage() {
  const [pathname, setPathname] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get("file");
    setError("");
    setPathname("");
    if (!(file instanceof File) || !file.size || !isAvatarType(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("The image must be 4.5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const query = new URLSearchParams({ filename: file.name });
      const response = await fetch(`/api/avatar/upload?${query}`, {
        method: "POST",
        body: file,
      });
      if (response.status === 413) {
        setError("The image must be 4.5 MB or smaller.");
        return;
      }
      const result = await response.json();
      if (!response.ok || !result.pathname) {
        setError(result.error ?? "Upload failed. Try again.");
        return;
      }
      setPathname(result.pathname);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-20">
      <h1 className="text-3xl font-bold text-chrome">Upload Your Avatar</h1>
      <form onSubmit={upload} className="mt-8 grid gap-4">
        <label htmlFor="file" className="font-semibold">Choose an image</label>
        <p id="requirements" className="text-sm text-muted">
          JPEG, PNG or WebP up to 4.5 MB. View your upload in this browser for 30 days.
        </p>
        <input
          id="file"
          name="file"
          type="file"
          required
          accept={AVATAR_TYPES.join(",")}
          aria-describedby="requirements"
          disabled={uploading}
          className="focus-ring w-full rounded-lg border border-border bg-surface text-sm file:mr-3 file:cursor-pointer file:bg-surface-deep file:px-4 file:py-3 file:font-semibold file:text-chrome"
        />
        <button
          type="submit"
          disabled={uploading}
          className="focus-ring justify-self-start rounded-full bg-brand px-6 py-3 font-semibold text-white disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Upload"}
        </button>
      </form>
      {error && <p role="alert" className="mt-5 text-brand">{error}</p>}
      <div role="status" className="mt-5">
        {pathname && (
          <a
            href={`/api/avatar/view?pathname=${encodeURIComponent(pathname)}`}
            className="focus-ring font-semibold text-brand underline underline-offset-4"
          >
            View file
          </a>
        )}
      </div>
    </main>
  );
}
