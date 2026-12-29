"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { ArrowLeft, Fingerprint } from "lucide-react";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#c6232d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a71d26] disabled:opacity-50";
const input =
  "w-full rounded-md border border-[#d4d5d8] bg-white px-3 py-2.5 text-sm font-medium text-[#182235] focus-visible:outline-2 focus-visible:outline-[#c6232d]";

async function auth(action: string, data: object = {}) {
  const response = await fetch("/api/admin/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || "The request failed. Try again.");
  return result;
}

export function AdminDashboard({ setup }: { setup: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    setBusy(true);
    setError("");
    try {
      const { options } = await auth("options", setup ? { code } : {});
      const response = setup
        ? await startRegistration({ optionsJSON: options })
        : await startAuthentication({ optionsJSON: options });
      await auth("verify", { response });
      window.location.reload();
    } catch (reason) {
      setError(
        reason instanceof Error && reason.name !== "NotAllowedError"
          ? reason.message
          : "Passkey verification was cancelled. Try again.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-[#111c30] px-5 py-12 text-[#182235]">
      <form onSubmit={signIn} className="w-full max-w-md rounded-2xl bg-[#faf8f6] p-7 shadow-2xl sm:p-10">
        <Image src="/logo.svg" alt="Dojo" width={142} height={40} priority className="h-auto w-36" />
        <h1 className="mt-9 text-2xl font-bold tracking-tight">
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
            <input className={input} name="code" type="password" autoComplete="off" required disabled={busy} />
          </label>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-[#ac2027]">{error}</p>}
        <button className={`${button} mt-7 w-full`} disabled={busy}>
          <Fingerprint size={19} />
          {busy ? "Verifying…" : setup ? "Create passkey" : "Sign in with passkey"}
        </button>
        <Link href="/" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#49546a] hover:text-[#b5232e]">
          <ArrowLeft size={16} /> Back to website
        </Link>
      </form>
    </main>
  );
}
