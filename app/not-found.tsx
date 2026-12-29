import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[70svh] place-items-center bg-background px-5 py-16 text-foreground">
      <section className="w-full max-w-xl border border-border bg-surface p-8 text-center sm:p-12">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-brand">404 · Page not found</p>
        <h1 className="mt-5 text-3xl font-extrabold text-chrome sm:text-4xl">We couldn’t find that page</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          The address may be wrong, or the page may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="focus-ring rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">
            Go to homepage
          </Link>
          <Link href="/showcase" className="focus-ring rounded-full border border-border px-5 py-3 text-sm font-bold text-chrome">
            Browse the showcase
          </Link>
        </div>
      </section>
    </main>
  );
}
