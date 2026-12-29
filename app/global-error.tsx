"use client";

import { ErrorState } from "./components/ErrorState";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorState
          title="Dojo is temporarily unavailable"
          description="Something went wrong while starting the site. Try again in a moment."
          error={error}
          onRetry={retry}
        />
      </body>
    </html>
  );
}
