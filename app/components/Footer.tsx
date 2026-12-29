import type { SiteContent } from "../lib/content";
import Image from "next/image";
import Link from "next/link";

export function Footer({ content, email, logo }: { logo: string; content: SiteContent["home"]["footer"]; email: string }) {
  return (
    <footer className="border-t border-border px-5 py-16 md:px-8">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image
            src={logo} unoptimized
            alt="Dojo Design & Sourcing"
            width={595}
            height={169}
            className="dojo-wordmark h-12 w-auto"
          />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{content.body}</p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
            {content.pipeline}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <Link href="/#journey" className="focus-ring transition-colors hover:text-chrome">
                {content.journeyLink}
              </Link>
            </li>
            <li>
              <Link href="/#estimator" className="focus-ring transition-colors hover:text-chrome">
                {content.estimatorLink}
              </Link>
            </li>
            <li>
              <Link href="/showcase" className="focus-ring transition-colors hover:text-chrome">
                {content.showcaseLink}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
            {content.support}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <a
                href={`mailto:${email}`}
                className="focus-ring transition-colors hover:text-chrome"
              >
                {email}
              </a>
            </li>
            <li>
              <Link href="/showcase#expertise" className="focus-ring transition-colors hover:text-chrome">
                {content.expertiseLink}
              </Link>
            </li>
            <li>
              <Link href="/#friction" className="focus-ring transition-colors hover:text-chrome">
                {content.faqLink}
              </Link>
            </li>
            <li>
              <Link href="/#about-dojo" className="focus-ring transition-colors hover:text-chrome">
                {content.aboutLink}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-14 border-t border-border pt-6 text-center text-[11px] uppercase tracking-[0.18em] text-muted">
        {content.copyright}
      </div>
    </footer>
  );
}
