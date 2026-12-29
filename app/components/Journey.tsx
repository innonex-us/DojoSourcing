"use client";

import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Factory,
  Globe,
  Maximize2,
  PencilRuler,
  Ship,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DesignStudioPanel, STUDIO_AUTOPLAY_MS } from "./DesignStudioPanel";
import type { DesignMode } from "./designStudioData";
import type { SiteContent } from "../lib/content";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const stageIcons = [Globe, PencilRuler, Factory, ShieldCheck, Truck, Ship];

export function Journey({
  navigation,
  stages,
  services,
  activeStep,
  onStageChange,
  onSelectStage,
}: {
  navigation: SiteContent["home"]["navigation"];
  stages: SiteContent["stages"];
  services: SiteContent["services"];
  activeStep: number;
  onStageChange: (index: number) => void;
  onSelectStage: (index: number) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [stagePinned, setStagePinned] = useState(false);
  const [studioMode, setStudioMode] = useState<DesignMode>("techpack");
  const [studioAutoplay, setStudioAutoplay] = useState(true);

  const activeStage = stages[activeStep];
  const service = services.find((item) => item.mode === studioMode)!;
  const artwork = activeStage.id === "design-innovation" ? service : activeStage;
  const autoplay = studioAutoplay && stagePinned && !expanded && activeStage.id === "design-innovation";

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      setStudioMode((cur) => {
        const idx = services.findIndex((s) => s.mode === cur);
        return services[(idx + 1) % services.length].mode;
      });
    }, STUDIO_AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [autoplay, services]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)", () => {
        const texts = gsap.utils.toArray<HTMLElement>(".journey-copy");
        const visuals = gsap.utils.toArray<HTMLElement>(".journey-visual");

        gsap.set(texts, { autoAlpha: 0, y: 28 });
        gsap.set(visuals, { autoAlpha: 0, scale: 1.06 });
        if (texts[0]) gsap.set(texts[0], { autoAlpha: 1, y: 0 });
        if (visuals[0]) gsap.set(visuals[0], { autoAlpha: 1, scale: 1 });

        const tl = gsap.timeline({
          onUpdate: () => {
            const idx = Math.min(stages.length - 1, Math.floor(tl.time() + 0.15));
            onStageChange(idx);
          },
          scrollTrigger: {
            id: "journey-pipeline",
            trigger: ".journey-stage",
            start: "top top",
            end: "+=4500",
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            onToggle: (self) => setStagePinned(self.isActive),
          },
        });

        tl.addLabel("stage0", 0);
        tl.to(
          ".journey-rail-fill",
          { scaleX: 1, ease: "none", duration: stages.length },
          0,
        );

        for (let i = 0; i < stages.length - 1; i++) {
          const tOut = i + 0.55;
          const tIn = i + 0.72;
          tl.to(
            texts[i],
            { autoAlpha: 0, y: -24, duration: 0.3, ease: "power2.in" },
            tOut,
          )
            .to(
              visuals[i],
              { autoAlpha: 0, scale: 0.96, duration: 0.35, ease: "power2.in" },
              tOut,
            )
            .to(
              texts[i + 1],
              { autoAlpha: 1, y: 0, duration: 0.38, ease: "power3.out" },
              tIn,
            )
            .to(
              visuals[i + 1],
              { autoAlpha: 1, scale: 1, duration: 0.42, ease: "power2.out" },
              tIn,
            )
            .addLabel(`stage${i + 1}`, i + 1.15);
        }

        tl.to({}, { duration: 0.25 }, stages.length);
        ScrollTrigger.refresh();
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="journey-section relative scroll-mt-28 border-t border-border bg-background md:motion-safe:[@media(min-height:600px)]:scroll-mt-0"
      aria-label="Dojo Design, Sourcing, Production, Quality & Shipment Slider"
    >
      <div className="journey-stage mx-auto flex w-full max-w-[1400px] flex-col px-5 pt-4 pb-36 md:px-[5%] md:pb-6 md:motion-safe:[@media(min-height:600px)]:min-h-svh md:motion-safe:[@media(min-height:600px)]:pt-28 [@media(max-height:710px)]:md:pb-3">
        <div className="grid grid-cols-3 gap-x-2 border-b border-border md:grid-cols-6">
          {stages.map((stage, idx) => {
            const Icon = stageIcons[idx];
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage(idx)}
                aria-label={`${String(idx + 1).padStart(2, "0")} ${stage.title}`}
                aria-pressed={idx === activeStep}
                className="focus-ring flex min-h-11 items-center justify-center gap-2 border-b-2 border-transparent py-1 text-xs font-semibold text-muted transition-colors hover:text-chrome aria-pressed:border-brand aria-pressed:text-brand md:min-h-12 md:py-2 xl:text-sm [@media(max-height:740px)]:md:min-h-10"
              >
                <Icon className="hidden h-5 w-5 shrink-0 xl:block" aria-hidden />
                <span>{stage.tag}</span>
              </button>
            );
          })}
        </div>
        <div className="journey-rail-fill h-0.5 w-full origin-left scale-x-0 bg-brand" />

        <div className="my-4 flex flex-1 flex-col gap-5 md:gap-6 [@media(max-height:740px)]:my-2 [@media(max-height:740px)]:gap-3">
          <div
            className={`relative flex-1 md:motion-safe:[@media(min-height:600px)]:aspect-auto ${
              activeStage.id === "about-dojo" ? "aspect-[725/425]" : "aspect-[7/2]"
            }`}
          >
            {stages.map((stage, idx) => (
              <div
                key={stage.id}
                className={`journey-visual absolute inset-0 overflow-hidden ${idx === activeStep ? "" : "invisible"}`}
              >
                {stage.id === "design-innovation" ? (
                  services.map((svc) => {
                    const isSlideActive = studioMode === svc.mode;
                    return (
                      <NextImage
                        key={svc.mode}
                        src={svc.image}
                        alt={svc.alt}
                        fill
                        unoptimized
                        aria-hidden={!isSlideActive}
                        className={`object-contain motion-safe:transition-opacity motion-safe:duration-500 ${
                          isSlideActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    );
                  })
                ) : (
                  <NextImage
                    src={stage.image}
                    alt={stage.alt}
                    fill
                    preload={idx === 0}
                    unoptimized
                    className={stage.id === "sourcing" || stage.id === "ready-to-ship" ? "object-cover" : "object-contain"}
                  />
                )}
              </div>
            ))}
            <button
              type="button"
              aria-label="View full-size image"
              aria-haspopup="dialog"
              onClick={() => {
                setExpanded(true);
                viewer.current?.showModal();
              }}
              className="focus-ring absolute right-0 top-full mt-1 grid size-9 place-items-center rounded-full border border-border bg-background text-chrome transition-colors hover:text-brand md:top-auto md:right-2 md:bottom-2 md:size-10"
            >
              <Maximize2 className="size-4" aria-hidden />
            </button>
          </div>
          <div className="grid items-start">
            {stages.map((stage, idx) => (
              <div
                key={stage.id}
                className={`journey-copy col-start-1 row-start-1 grid gap-3 md:grid-cols-[34%_1fr] md:gap-6 lg:grid-cols-[39%_1fr] lg:gap-10 ${idx === activeStep ? "" : "invisible"}`}
              >
                <div className={stage.id === "about-dojo" ? "contents md:block" : undefined}>
                  <h2 className="pr-10 text-2xl font-bold uppercase leading-[1.05] tracking-tight text-brand md:pr-0 md:text-[clamp(1.5rem,2.6vw,2.5rem)] [@media(max-height:740px)]:md:text-2xl">
                    {stage.title}
                  </h2>
                  {stage.id === "design-innovation" && (
                    <DesignStudioPanel
                      services={services}
                      mode={studioMode}
                      autoplay={autoplay}
                      onSelectMode={(m) => {
                        setStudioAutoplay(false);
                        setStudioMode(m);
                      }}
                    />
                  )}
                  {stage.id === "about-dojo" && (
                    <div className="order-last mt-4 flex flex-wrap gap-3">
                      <a
                        href="#estimator"
                        data-cursor="magnet"
                        className="focus-ring inline-flex items-center gap-2 rounded-full bg-cta-red px-5 py-3 text-xs font-bold uppercase tracking-wide text-white"
                      >
                        {navigation.estimateButton} <ArrowDown className="size-4" aria-hidden />
                      </a>
                      <Link
                        href="/showcase"
                        data-cursor="magnet"
                        className="focus-ring inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-xs font-bold uppercase tracking-wide text-chrome hover:border-brand hover:text-brand"
                      >
                        {navigation.showcaseButton} <ArrowUpRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  )}
                </div>
                <div className="text-sm/5 text-foreground md:pr-28 xl:text-base/6 [@media(max-height:740px)]:text-sm/5">
                  {stage.lede && <p className="mb-1 font-bold">{stage.lede}</p>}
                  <p>{stage.id === "design-innovation" ? service.blurb : stage.body}</p>
                  {stage.sectionTitle && (
                    <>
                      <h3 className="mt-2 font-bold">{stage.sectionTitle}</h3>
                      <p>{stage.sectionBody}</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Telemetry Bar */}
        <div className="pointer-events-none relative z-10 mx-auto hidden w-full max-w-[1400px] items-center justify-between pr-40 md:motion-safe:[@media(min-height:821px)]:flex text-xs font-semibold text-muted">
          <span>{navigation.scrollText}</span>
          <Link
            href="/showcase"
            className="pointer-events-auto inline-flex items-center gap-1.5 transition-colors hover:text-brand"
          >
            <span>{navigation.showcaseButton}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
      <dialog
        ref={viewer}
        aria-label="Full-size image"
        onClose={() => setExpanded(false)}
        className="m-auto max-h-[92svh] w-[96vw] max-w-none overflow-hidden bg-background text-chrome backdrop:bg-black/80"
      >
        <button
          type="button"
          aria-label="Close full-size image"
          className="focus-ring absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-background shadow-lg hover:text-brand"
          onClick={() => viewer.current?.close()}
        >
          <X className="size-5" aria-hidden />
        </button>
        {expanded && (
          <div className="max-h-[92svh] overflow-auto overscroll-contain">
            <div className="flex min-h-[60svh] min-w-max items-center justify-center py-16">
              <NextImage
                src={artwork.image}
                alt={artwork.alt}
                width={1512}
                height={430}
                unoptimized
                className="h-auto w-auto max-w-none"
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
