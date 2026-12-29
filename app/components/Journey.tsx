"use client";

import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Factory,
  Globe,
  PencilRuler,
  Ship,
  ShieldCheck,
  Truck,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DesignStudioPanel, STUDIO_AUTOPLAY_MS } from "./DesignStudioPanel";
import { DESIGN_SERVICES, type DesignMode } from "./designStudioData";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STAGES = [
  {
    num: "01",
    id: "sourcing",
    icon: Globe,
    tag: "SOURCING",
    title: "Global Sourcing",
    image: "/images/apparel-atelier.jpg",
    alt: "Apparel fabric and trim sourcing desk with swatches and specifications",
    body: "DOJO connects you directly with apparel factories and fabric and trim suppliers in Bangladesh and China. We match suppliers to your product category, quality standards, target cost, order volume, and delivery timeline. Before you place an order, we compare quotes, confirm minimum order quantities and lead times, and coordinate material samples. Once you select a factory, we support final costing, sample approvals, and bulk production follow-up.",
  },
  {
    num: "02",
    id: "design-innovation",
    icon: PencilRuler,
    tag: "DESIGN AND INNOVATION",
    title: "Design and Innovation",
  },
  {
    num: "03",
    id: "production",
    icon: Factory,
    tag: "FACTORY PRODUCTION",
    title: "Production",
    image: "/images/journey/production.webp",
    alt: "Sewing line producing pink puffer jackets",
    body: "DOJO works directly with your factory to keep bulk production aligned with approved samples, specifications, and delivery dates. Before production starts, we confirm material readiness, outstanding approvals, and the production schedule. We then track progress from cutting and sewing through finishing and packing, flag delays or quality issues, and follow up on corrective actions. You receive updates on production status, open issues, and shipment readiness.",
  },
  {
    num: "04",
    id: "quality",
    icon: ShieldCheck,
    tag: "QUALITY ASSURANCE",
    title: "Quality",
    image: "/images/journey/quality.webp",
    alt: "Inspectors measuring and checking plaid shirts on the factory floor",
    body: "DOJO is your second set of eyes on the factory floor in Bangladesh. We check garment measurements, workmanship, finishing, and packaging against your requirements, flag defects early, and follow up on factory corrections. We document findings with photos and measurement records and coordinate final pre-shipment inspections using your AQL criteria.",
  },
  {
    num: "05",
    id: "ready-to-ship",
    icon: Truck,
    tag: "READY TO SHIP",
    title: "Ready To Ship",
    image: "/images/apparel-truck.jpg",
    alt: "Export-ready apparel inventory loaded for port dispatch",
    lede: "Available stock. Shorter lead times.",
    body: "Source in-stock apparel, fabrics, home textiles, and handicrafts from Bangladesh. Share your product requirements, target price, and order quantity, and DOJO will check availability with local suppliers.",
    sectionTitle: "From Stock Check to Shipment",
    sectionBody:
      "We share product photos, specifications, available quantities, and estimated dispatch dates. Once you select a stock lot, we can coordinate sample review, pre-shipment quality checks, and dispatch with the supplier.",
  },
  {
    num: "06",
    id: "about-dojo",
    icon: Ship,
    tag: "ABOUT DOJO",
    title: "About Dojo",
    image: "/images/journey/about-dojo.webp",
    alt: "Illustrated container ship carrying cargo across the ocean",
    body: "DOJO Design & Sourcing is a Bangladesh-based apparel partner for brands and retailers. We bring design, product development, sourcing, production follow-up, and quality assurance together under one team. From the first sketch to pre-shipment inspection, we work directly with factories and suppliers to keep your specifications, approvals, and timelines on track.",
  },
] as const;

export function Journey({
  activeStep,
  onStageChange,
  onSelectStage,
}: {
  activeStep: number;
  onStageChange: (index: number) => void;
  onSelectStage: (index: number) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [stagePinned, setStagePinned] = useState(false);
  const [studioMode, setStudioMode] = useState<DesignMode>("techpack");
  const [studioAutoplay, setStudioAutoplay] = useState(true);

  useEffect(() => {
    if (!studioAutoplay || !stagePinned || STAGES[activeStep].id !== "design-innovation") return;
    const id = window.setInterval(() => {
      setStudioMode((cur) => {
        const idx = DESIGN_SERVICES.findIndex((s) => s.mode === cur);
        return DESIGN_SERVICES[(idx + 1) % DESIGN_SERVICES.length].mode;
      });
    }, STUDIO_AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [studioAutoplay, stagePinned, activeStep]);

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
            const idx = Math.min(STAGES.length - 1, Math.floor(tl.time() + 0.15));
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
          { scaleX: 1, ease: "none", duration: STAGES.length },
          0,
        );

        for (let i = 0; i < STAGES.length - 1; i++) {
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

        tl.to({}, { duration: 0.25 }, STAGES.length);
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
      <div className="journey-stage mx-auto flex w-full max-w-[1480px] flex-col px-5 pt-4 pb-36 md:px-6 md:pb-6 md:motion-safe:[@media(min-height:600px)]:min-h-svh md:motion-safe:[@media(min-height:600px)]:pt-32 md:motion-safe:[@media(min-height:600px)]:[@media(max-height:710px)]:pt-[116px] [@media(max-height:710px)]:md:pb-3 lg:px-10">
        <div className="grid grid-cols-3 gap-x-2 border-b border-border md:grid-cols-6">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <button
                key={stage.num}
                type="button"
                onClick={() => onSelectStage(idx)}
                aria-label={`${stage.num} ${stage.title}`}
                aria-pressed={idx === activeStep}
                className="focus-ring flex min-h-11 items-center justify-center gap-2 border-b-2 border-transparent py-1 text-xs font-semibold text-muted transition-colors hover:text-chrome aria-pressed:border-brand aria-pressed:text-brand md:min-h-14 md:py-2 xl:text-sm [@media(max-height:710px)]:md:min-h-10"
              >
                <Icon className="hidden h-5 w-5 shrink-0 lg:block" aria-hidden />
                <span>{stage.tag}</span>
              </button>
            );
          })}
        </div>
        <div className="journey-rail-fill h-0.5 w-full origin-left scale-x-0 bg-brand" />

        <div className="grid flex-1 gap-4 py-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-5 md:py-5 [@media(max-height:710px)]:py-2 lg:grid-cols-2 lg:gap-10 xl:gap-16">
          <div className="grid items-center">
            {STAGES.map((stage, idx) => (
              <div
                key={stage.num}
                className={`journey-copy col-start-1 row-start-1 ${idx === activeStep ? "" : "invisible"}`}
              >
                <h2 className="text-2xl font-extrabold uppercase leading-[1.05] tracking-tight text-brand md:text-3xl lg:text-4xl xl:text-5xl [@media(max-height:710px)]:md:text-3xl">
                  {stage.title}
                </h2>
                {stage.id === "design-innovation" ? (
                  <DesignStudioPanel
                    mode={studioMode}
                    autoplay={studioAutoplay && stagePinned && STAGES[activeStep].id === "design-innovation"}
                    onSelectMode={(m) => {
                      setStudioAutoplay(false);
                      setStudioMode(m);
                    }}
                  />
                ) : (
                  <div className="mt-3 sm:mt-5">
                    {"lede" in stage && stage.lede ? (
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-chrome sm:text-xs sm:tracking-[0.22em]">
                        {stage.lede}
                      </p>
                    ) : null}
                    <p
                      className={`text-sm/5 text-foreground md:leading-relaxed xl:text-base [@media(max-height:710px)]:text-sm/5 ${
                        "lede" in stage && stage.lede ? "mt-2 sm:mt-3" : ""
                      }`}
                    >
                      {stage.body}
                    </p>
                    {"sectionTitle" in stage && stage.sectionTitle ? (
                      <>
                        <h3 className="mt-4 text-xs font-extrabold uppercase tracking-[0.18em] text-chrome sm:text-sm">
                          {stage.sectionTitle}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-foreground xl:text-base [@media(max-height:710px)]:text-sm/5">
                          {stage.sectionBody}
                        </p>
                      </>
                    ) : null}
                  </div>
                )}

                {idx === STAGES.length - 1 ? (
                  <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
                    <a
                      href="#estimator"
                      data-cursor="magnet"
                      className="focus-ring inline-flex items-center gap-2 rounded-full bg-cta-red px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-[0_12px_28px_rgba(220,38,38,0.3)] transition-transform hover:scale-[1.03]"
                    >
                      <span>Estimate Your Run</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                    </a>
                    <Link
                      href="/showcase"
                      data-cursor="magnet"
                      className="focus-ring inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-chrome transition-colors hover:border-brand hover:text-brand"
                    >
                      <span>Product Showcase</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="relative row-start-1 aspect-[7/2] overflow-hidden md:col-start-2 md:aspect-auto">
            {STAGES.map((stage, idx) => (
              <div
                key={stage.id}
                className={`journey-visual absolute inset-0 ${idx === activeStep ? "" : "invisible"}`}
              >
                {stage.id === "design-innovation" ? (
                  DESIGN_SERVICES.map((svc) => {
                    const isSlideActive = studioMode === svc.mode;
                    return (
                      <NextImage
                        key={svc.mode}
                        src={svc.image}
                        alt={svc.alt}
                        fill
                        quality={90}
                        sizes="(max-width: 767px) 90vw, (min-width: 1480px) 670px, 50vw"
                        aria-hidden={!isSlideActive}
                        className={`object-contain motion-safe:transition-[opacity,scale] motion-safe:duration-700 motion-safe:ease-out ${
                          isSlideActive ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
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
                    quality={90}
                    sizes="(max-width: 767px) 90vw, (min-width: 1480px) 670px, 50vw"
                    className={stage.id === "sourcing" || stage.id === "ready-to-ship" ? "object-cover" : "object-contain"}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Telemetry Bar */}
        <div className="pointer-events-none relative z-10 mx-auto hidden w-full max-w-[1400px] items-center justify-between pr-40 md:motion-safe:[@media(min-height:600px)]:flex text-xs font-semibold text-muted [@media(max-height:620px)]:hidden">
          <span>Scroll or select a stage to explore</span>
          <Link
            href="/showcase"
            className="pointer-events-auto inline-flex items-center gap-1.5 transition-colors hover:text-brand"
          >
            <span>Product Showcase</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
