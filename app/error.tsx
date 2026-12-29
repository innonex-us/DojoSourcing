"use client";

import { ErrorState } from "./components/ErrorState";

export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      title="This page ran into a problem"
      description="The page could not load. Try again, or return to the homepage."
      error={error}
      onRetry={retry}
    />
  );
}
