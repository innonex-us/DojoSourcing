"use client";

import { ClipboardList, Palette, Presentation, Ruler, ScanLine, type LucideIcon } from "lucide-react";
import { DESIGN_SERVICES, type DesignMode } from "./designStudioData";

const SERVICE_ICONS: Record<DesignMode, LucideIcon> = {
  techpack: ClipboardList,
  bom: Palette,
  sampling: ScanLine,
  development: Ruler,
  presentation: Presentation,
};

export const STUDIO_AUTOPLAY_MS = 7000;

export function DesignStudioPanel({
  mode,
  autoplay,
  onSelectMode,
}: {
  mode: DesignMode;
  autoplay: boolean;
  onSelectMode: (mode: DesignMode) => void;
}) {
  const description = DESIGN_SERVICES.find((service) => service.mode === mode)?.blurb;

  return (
    <div className="pointer-events-auto mt-3 md:mt-4">
      <div
        role="tablist"
        aria-label="Design and innovation services"
        className="flex flex-wrap gap-1.5"
      >
        {DESIGN_SERVICES.map((s) => {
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
              className={`focus-ring relative flex min-h-10 [@media(max-height:710px)]:min-h-8 items-center justify-center gap-1.5 overflow-hidden border px-2.5 text-xs font-semibold transition-colors ${
                on
                  ? "border-chrome bg-chrome text-background"
                  : "border-border bg-background text-foreground hover:border-brand"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span>{s.label}</span>
              {on && autoplay ? (
                <span
                  key={`${s.mode}-timer`}
                  aria-hidden
                  className="pointer-events-none motion-safe:animate-[studio-progress_linear_forwards] absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand"
                  style={{ animationDuration: `${STUDIO_AUTOPLAY_MS}ms` }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {description ? (
        <p className="mt-3 text-sm/5 text-foreground md:mt-4 md:leading-relaxed xl:text-base [@media(max-height:710px)]:text-sm/5">
          {description}
        </p>
      ) : null}
    </div>
  );
}
