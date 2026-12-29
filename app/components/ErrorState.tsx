"use client";

import Link from "next/link";
import { useEffect } from "react";

type ErrorStateProps = {
  title: string;
  description: string;
  error?: Error & { digest?: string };
  onRetry?: () => void;
};

export function ErrorState({ title, description, error, onRetry }: ErrorStateProps) {
  useEffect(() => {
    if (error) console.error("Application render error", error.digest ?? error.name);
  }, [error]);

  return (
    <main className="grid min-h-[70svh] place-items-center bg-background px-5 py-16 text-foreground">
      <section className="w-full max-w-xl border border-border bg-surface p-8 text-center sm:p-12">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-brand">
          Dojo Design &amp; Sourcing
        </p>
        <h1 className="mt-5 text-3xl font-extrabold text-chrome sm:text-4xl">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-muted">{description}</p>
        {error?.digest && (
          <p className="mt-4 font-mono text-xs text-muted">Reference: {error.digest}</p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="focus-ring rounded-full bg-brand px-5 py-3 text-sm font-bold text-white"
            >
              Try again
            </button>
          )}
          <Link
            href="/"
            className="focus-ring rounded-full border border-border px-5 py-3 text-sm font-bold text-chrome"
          >
            Go to homepage
          </Link>
        </div>
      </section>
    </main>
  );
}
