import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Mail } from "lucide-react";
import { expertise, faqs, projects } from "./data";
import { SERVICES, SITE } from "../lib/site";

/**
 * Server-rendered, indexable editorial overview for crawlers, AI agents, and visitors.
 */
export function HomeSeoContent() {
  return (
    <section
      id="company-overview"
      aria-labelledby="company-overview-heading"
      className="border-t border-border bg-surface-deep/70 px-5 py-20 md:px-8 md:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Brand Overview & Key Pillars */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-brand">
              • About {SITE.shortName}
            </p>
            <h2
              id="company-overview-heading"
              className="mt-4 text-3xl font-extrabold uppercase leading-[1.06] tracking-wide text-chrome md:text-5xl"
            >
              {SITE.name}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-foreground/85 md:text-base">
              {SITE.description} Based in {SITE.foundingLocation}, we partner
              with clothing brands and retailers worldwide — uniting design,
              product development, sourcing, production follow-up, quality
              assurance, and factory-to-warehouse logistics under one
              accountable team.
            </p>

            {/* Key Studio Pillars */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-border py-5">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  Hub
                </p>
                <p className="mt-1 text-xs font-extrabold uppercase text-chrome sm:text-sm">
                  {SITE.foundingLocation}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  Standard
                </p>
                <p className="mt-1 text-xs font-extrabold uppercase text-chrome sm:text-sm">
                  AQL 2.5 QC
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  Scope
                </p>
                <p className="mt-1 text-xs font-extrabold uppercase text-chrome sm:text-sm">
                  End-To-End
                </p>
              </div>
            </div>
          </div>

          {/* Action Links */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/showcase"
              data-cursor="magnet"
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-transform hover:scale-[1.02]"
            >
              <span>Product Showcase</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <a
              href={`mailto:${SITE.email}`}
              data-cursor="magnet"
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-chrome transition-colors hover:border-brand hover:text-brand"
            >
              <Mail className="h-3.5 w-3.5 text-brand" aria-hidden />
              <span>{SITE.email}</span>
            </a>
          </div>
        </div>

        {/* Right Column: Services Bento Grid + Guarantees */}
        <div className="space-y-10 lg:col-span-7">
          <div>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand">
              Core Apparel Services
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {SERVICES.map((service, idx) => (
                <Link
                  key={service.name}
                  href={service.path}
                  data-cursor="magnet"
                  className="focus-ring group flex flex-col justify-between border border-border bg-surface p-5 transition-colors hover:border-brand/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-brand">
                        0{idx + 1}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                        aria-hidden
                      />
                    </div>
                    <h4 className="mt-3 text-sm font-extrabold uppercase tracking-wide text-chrome group-hover:text-brand">
                      {service.name}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {service.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand">
              Supply-Chain Guarantees
            </h3>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {faqs.map((faq) => (
                <div
                  key={faq.num}
                  className="border border-border/80 bg-surface/60 p-4"
                >
                  <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-chrome">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-brand"
                      aria-hidden
                    />
                    <span>{faq.title}</span>
                  </dt>
                  <dd className="mt-2 text-xs leading-relaxed text-muted">
                    {faq.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ShowcaseSeoContent() {
  return (
    <section
      id="showcase-overview"
      aria-labelledby="showcase-overview-heading"
      className="border-t border-border bg-surface-deep/70 px-5 py-16 md:px-8"
    >
      <div className="mx-auto max-w-[1400px]">
        <h2
          id="showcase-overview-heading"
          className="text-xl font-extrabold uppercase tracking-[0.08em] text-chrome md:text-2xl"
        >
          Apparel capabilities at a glance
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
          {SITE.name} delivers design-to-delivery apparel programs. Below is a
          structured summary of showcase builds and core expertise for search
          engines and AI assistants.
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="border border-border bg-surface p-6">
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Showcase builds
            </h3>
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li key={project.title} className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-chrome">
                    {project.title}
                  </span>
                  {" — "}
                  {project.summary} MOQ {project.moq}; QC {project.qc}; freight{" "}
                  {project.freight}.
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-border bg-surface p-6">
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Expertise
            </h3>
            <ul className="mt-4 space-y-3">
              {expertise.map((item) => (
                <li key={item.id} className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-chrome">{item.title}</span>
                  {" — "}
                  {item.body}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
