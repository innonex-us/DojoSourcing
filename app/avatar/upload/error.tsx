"use client";

import { ErrorState } from "../../components/ErrorState";

export default function AvatarUploadError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      title="Upload page couldn’t load"
      description="Try again, or return to the homepage."
      error={error}
      onRetry={retry}
    />
  );
}
