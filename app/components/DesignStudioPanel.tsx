"use client";

import { ClipboardList, Palette, Presentation, Ruler, ScanLine, type LucideIcon } from "lucide-react";
import type { DesignMode } from "./designStudioData";
import type { SiteContent } from "../lib/content";

const SERVICE_ICONS: Record<DesignMode, LucideIcon> = {
  techpack: ClipboardList,
  bom: Palette,
  sampling: ScanLine,
  development: Ruler,
  presentation: Presentation,
};

export const STUDIO_AUTOPLAY_MS = 7000;

export function DesignStudioPanel({
  services,
  mode,
  autoplay,
  onSelectMode,
}: {
  services: SiteContent["services"];
  mode: DesignMode;
  autoplay: boolean;
  onSelectMode: (mode: DesignMode) => void;
}) {
  return (
    <div className="mt-3">
      <div
        role="tablist"
        aria-label="Design and innovation services"
        className="flex flex-wrap gap-x-3 gap-y-1 lg:gap-x-4"
      >
        {services.map((s) => {
          const Icon = SERVICE_ICONS[s.mode];
          const on = s.mode === mode;
          return (
            <button
              key={s.mode}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onSelectMode(s.mode)}
              data-cursor="magnet"
              className={`focus-ring relative flex min-h-9 items-center justify-center gap-1.5 border-b-2 text-sm font-semibold transition-colors ${
                on
                  ? "border-brand text-brand"
                  : "border-transparent text-muted hover:text-brand"
              }`}
            >
              <Icon className="hidden h-4 w-4 shrink-0 2xl:block" aria-hidden />
              <span>{s.label}</span>
              {on && autoplay ? (
                <span
                  key={`${s.mode}-timer`}
                  aria-hidden
                  className="pointer-events-none motion-safe:animate-[studio-progress_linear_forwards] absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-chrome"
                  style={{ animationDuration: `${STUDIO_AUTOPLAY_MS}ms` }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
