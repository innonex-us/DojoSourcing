export function LoadingState({ label = "Loading page" }: { label?: string }) {
  return (
    <main
      className="grid min-h-[70svh] place-items-center bg-background px-5 text-foreground"
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <span className="mx-auto block size-8 animate-spin rounded-full border-2 border-border border-t-brand" aria-hidden />
        <p className="mt-4 text-sm font-semibold text-muted">{label}</p>
      </div>
    </main>
  );
}
