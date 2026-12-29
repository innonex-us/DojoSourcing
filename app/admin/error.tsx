"use client";

import { ErrorState } from "../components/ErrorState";

export default function AdminError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      title="Admin couldn’t load"
      description="Your changes are still safe. Reload this section or return to the homepage."
      error={error}
      onRetry={retry}
    />
  );
}
