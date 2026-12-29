"use client";

import type { SiteContent } from "../lib/content";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

export const SUB_NAV = [
  { id: "#sourcing", label: "Sourcing" },
  { id: "#design-innovation", label: "Design & Innovation" },
  { id: "#production", label: "Production" },
  { id: "#quality", label: "Quality Assurance" },
  { id: "#ready-to-ship", label: "Ready to Ship" },
  { id: "#about-dojo", label: "About Dojo" },
] as const;

export function Header({
  navigation,
  activeSection = SUB_NAV[0].id,
  mode = "home",
  onNavigate,
}: {
  navigation: SiteContent["home"]["navigation"];
  activeSection?: string;
  mode?: "home" | "showcase";
  onNavigate?: (selector: string) => void;
}) {
  const navRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [activeSection]);

  function handleNav(e: React.MouseEvent<HTMLAnchorElement>, selector: string) {
    if (onNavigate && mode === "home") {
      e.preventDefault();
      onNavigate(selector);
    }
  }

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 bg-background">
      {/* Scroll Progress Rail */}
      <div
        aria-hidden
        className="scroll-progress-bar fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-brand"
      />

      {/* Top Brand Bar */}
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:px-[5%]">
        <Link
          href="/"
          data-cursor="magnet"
          className="focus-ring site-logo"
        >
          <Image
            src={navigation.logo}
            unoptimized
            alt="Dojo Design & Sourcing home"
            width={595}
            height={169}
            className="dojo-wordmark h-9 w-auto md:h-11"
            preload
          />
        </Link>

        <div className="flex items-center gap-6 text-xs text-foreground underline underline-offset-4 md:gap-8 md:text-sm">
          {mode === "showcase" ? (
            <Link
              href="/"
              data-cursor="magnet"
              className="focus-ring transition-colors hover:text-brand"
            >
              {navigation.homeLink}
            </Link>
          ) : (
            <Link
              href="/showcase"
              data-cursor="magnet"
              className="focus-ring transition-colors hover:text-brand"
            >
              {navigation.showcaseLink}
            </Link>
          )}
          <Link
            href="/#contact"
            onClick={(e) => handleNav(e, "#contact")}
            data-cursor="magnet"
            className="focus-ring transition-colors hover:text-brand"
          >
            {navigation.contactLink}
          </Link>
        </div>
      </div>

      {/* Secondary Editorial Category Strip (matches PDF layout) */}
      <nav
        aria-label="Primary sections"
        className="mx-auto max-w-[1400px] px-5 md:px-[5%]"
      >
        <div
          ref={navRef}
          className="relative flex h-12 items-center justify-between gap-6 overflow-x-auto border-y border-border text-sm text-foreground lg:text-base"
        >
          {SUB_NAV.map((item, index) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={`/${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={(e) => handleNav(e, item.id)}
                className={`focus-ring flex h-full shrink-0 items-center border-b-2 transition-colors ${
                  isActive ? "border-brand font-bold text-brand" : "border-transparent hover:text-brand"
                }`}
              >
                {[navigation.sourcing, navigation.design, navigation.production, navigation.quality, navigation.shipping, navigation.about][index]}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
