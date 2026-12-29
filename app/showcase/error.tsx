"use client";

import { ErrorState } from "../components/ErrorState";

export default function ShowcaseError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      title="The showcase couldn’t load"
      description="Try loading the showcase again, or return to the homepage."
      error={error}
      onRetry={retry}
    />
  );
}
