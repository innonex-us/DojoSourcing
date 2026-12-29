"use client";

import type { SiteContent } from "../lib/content";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Header, SUB_NAV } from "./Header";
import { Preloader } from "./Preloader";
import { Hero } from "./Hero";
import { Journey } from "./Journey";
import { Experience } from "./Experience";
import { Estimator, type EstimatePayload } from "./Estimator";
import { Accordion } from "./Accordion";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { Fabs } from "./Fabs";
import { KineticCursor } from "./KineticCursor";
import { useTheme } from "./useTheme";

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  DrawSVGPlugin,
);

export function Landing({
  content,
  seoSlot,
}: {
  content: SiteContent;
  seoSlot?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const { theme, accent, setTheme, setAccent } = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [estimatePrefill, setEstimatePrefill] =
    useState<EstimatePayload | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Global Scroll Progress Bar
          gsap.to(".scroll-progress-bar", {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.2,
            },
          });

          // 3. Hero DrawSVG + SplitText + ScrambleText Intro
          const heroSplit = SplitText.create(".hero-title", {
            type: "words,chars",
            mask: "chars",
          });

          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          intro
            .from(".site-logo", { autoAlpha: 0, y: -10, duration: 0.4 })
            .from(
              ".hero-draw-path",
              { drawSVG: 0, duration: 0.85, stagger: 0.08, ease: "power2.inOut" },
              "-=0.2",
            )
            .from(
              heroSplit.chars,
              {
                yPercent: 110,
                autoAlpha: 0,
                duration: 0.65,
                stagger: 0.022,
                ease: "power4.out",
              },
              "-=0.55",
            )
            .from(".hero-sub", { autoAlpha: 0, y: 16, duration: 0.45 }, "-=0.3")
            .from(".hero-actions", { autoAlpha: 0, y: 14, duration: 0.4 }, "-=0.25")
            .from(".hero-scroll", { autoAlpha: 0, y: 10, duration: 0.35 }, "-=0.2");

          gsap.to(".hero-video", {
            scale: 1.08,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });

          // 4. Brands & Global Hubs Velocity-Reactive Dual Marquee
          const rowLeft = document.querySelector<HTMLElement>(".marquee-row-left");
          const rowRight = document.querySelector<HTMLElement>(".marquee-row-right");
          if (rowLeft && rowRight) {
            const tweenLeft = gsap.to(rowLeft, {
              xPercent: -50,
              duration: 28,
              ease: "none",
              repeat: -1,
            });
            gsap.set(rowRight, { xPercent: -50 });
            const tweenRight = gsap.to(rowRight, {
              xPercent: 0,
              duration: 32,
              ease: "none",
              repeat: -1,
            });
            const clampSkew = gsap.utils.clamp(-6, 6);
            const resetVelocity = gsap.delayedCall(0.18, () => {
              gsap.to([tweenLeft, tweenRight], { timeScale: 1, duration: 0.5 });
              gsap.to([rowLeft, rowRight], { skewX: 0, duration: 0.5 });
            }).pause();

            ScrollTrigger.create({
              trigger: ".experience",
              start: "top bottom",
              end: "bottom top",
              onUpdate: (self) => {
                const vel = self.getVelocity();
                const boost = 1 + Math.min(Math.abs(vel) / 500, 3.2);
                const skew = clampSkew(vel / -450);
                tweenLeft.timeScale(boost);
                tweenRight.timeScale(boost);
                gsap.to(rowLeft, { skewX: skew, duration: 0.2, overwrite: "auto" });
                gsap.to(rowRight, { skewX: -skew, duration: 0.2, overwrite: "auto" });
                resetVelocity.restart(true);
              },
            });
          }

          // 6. ScrollTrigger Entrances for Brands, Estimator, FAQ & Contact
          gsap.from(".experience > div:first-child > *", {
            autoAlpha: 0,
            y: 32,
            duration: 0.6,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".experience",
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          });

          gsap.from(".estimator > div > *", {
            autoAlpha: 0,
            y: 32,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".estimator",
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          });

          gsap.from(".faq-item", {
            autoAlpha: 0,
            y: 26,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".accordion-section",
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          });

          gsap.from(".contact > div > *", {
            autoAlpha: 0,
            y: 30,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".contact",
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          });

          ScrollTrigger.refresh();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  function selectStage(index: number) {
    const slider = ScrollTrigger.getById("journey-pipeline");
    if (slider) {
      window.scrollTo({ top: slider.labelToScroll(`stage${index}`) });
    } else {
      setActiveStep(index);
      document.getElementById("journey")?.scrollIntoView();
    }
  }

  function navigateTo(selector: string) {
    const index = SUB_NAV.findIndex(({ id }) => id === selector);
    if (index >= 0) {
      selectStage(index);
    } else {
      document.querySelector(selector)?.scrollIntoView();
    }
  }

  useEffect(() => {
    const followStageLink = () => {
      const index = SUB_NAV.findIndex(({ id }) => id === window.location.hash);
      if (index >= 0) selectStage(index);
    };
    followStageLink();
    window.addEventListener("hashchange", followStageLink);
    return () => window.removeEventListener("hashchange", followStageLink);
  }, []);

  return (
    <div ref={root} className="relative min-h-svh bg-background text-foreground">
      <Preloader />
      <KineticCursor />

      <Header navigation={content.home.navigation} activeSection={SUB_NAV[activeStep].id} mode="home" onNavigate={navigateTo} />
      <main>
        <Hero content={content.home.hero} onEnterDojo={() => navigateTo(SUB_NAV[0].id)} />
        <Journey
          navigation={content.home.navigation}
          stages={content.stages}
          services={content.services}
          activeStep={activeStep}
          onStageChange={setActiveStep}
          onSelectStage={selectStage}
        />
        <Experience brands={content.brands} content={content.home.experience} />
        <Estimator
          content={content.home.estimator}
          onLockEstimate={(payload) => {
            setEstimatePrefill(payload);
            navigateTo("#contact");
          }}
        />
        <Accordion eyebrow={content.home.faq.eyebrow} title={content.home.faq.title} faqs={content.faqs} />
        <Contact
          content={content.home.contact}
          key={estimatePrefill?.summary ?? "default"}
          estimatePrefill={estimatePrefill}
        />
        {seoSlot}
      </main>
      <Footer logo={content.home.navigation.logo} content={content.home.footer} email={content.home.contact.email} />
      <Fabs
        theme={theme}
        accent={accent}
        onSetTheme={setTheme}
        onSetAccent={setAccent}
      />
    </div>
  );
}
