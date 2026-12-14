import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import kenafricLogoReverse from "@/brand/kenafric-logo-reverse.png";
import kenafricMarkReverse from "@/brand/kenafric-k-reverse.png";
import reinventedByAidapt from "@/brand/reinvented-by-aidapt.png";

/** Where the footer credit goes. */
const AIDAPT_URL = "https://aidapt.co";

/**
 * The page chrome, in one place.
 *
 * Six views each built their own header, and they disagreed: the wordmark led
 * on the board and the requisition page but sat on the far right of a role
 * page, where a back button had taken its place. Things that look the same
 * have to live in the same place or the reader cannot predict them, so the
 * wordmark now always leads and always goes home, and the trail of where you
 * are reads left to right after it — which is what the brand's chevron means.
 *
 * The header is solid Kenafric navy with the reverse logo, and the content
 * scrolls beneath it. It sits at `z-sticky`, below the overlay layers, so a
 * dialog covers it rather than opening underneath it.
 *
 * The footer closes every page the same way: a hairline, then a small
 * "Reinvented by Aidapt" credit centred and linked to aidapt.co.
 */

export interface Crumb {
  label: string;
  /** Omitted for the current page, which is not a link to itself. */
  to?: string;
  /** Dropped below `sm`, where the page's own h1 already says it. */
  compactHidden?: boolean;
}

const CRUMB_TEXT = "truncate text-body-sm font-medium";

export const PageShell = ({
  width = "default",
  crumbs = [],
  trail,
  children,
  mainClassName,
}: {
  /**
   * Kept so callers still compile, but every view now spans the full width:
   * the header, the page and the footer line up edge to edge on any screen.
   * Reading measure is held by the text itself (`measure`, `max-w-[40ch]`),
   * not by a centred column.
   */
  width?: "default" | "wide" | "full";
  crumbs?: Crumb[];
  /** Right-hand slot: the section label, or an action. */
  trail?: React.ReactNode;
  children: React.ReactNode;
  mainClassName?: string;
}) => {
  void width;
  const container = "";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Every view is a long scroll with a landmark header. Without this a
          keyboard user tabs the whole nav before reaching the content, and on
          a role page that is the difference between reading the role and
          reading the chrome again. */}
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-6 focus-visible:top-4 focus-visible:z-max focus-visible:rounded-md focus-visible:bg-white focus-visible:px-4 focus-visible:py-2 focus-visible:text-body-sm focus-visible:font-semibold focus-visible:text-navy-500 focus-visible:shadow-md"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-sticky">
        <div className="chrome-top on-navy">
          <div
            className={cn(
              "mx-auto flex h-16 items-center justify-between gap-4 px-6 lg:px-8",
              container,
            )}
          >
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Link
                to="/"
                aria-label="Kenafric, all open roles"
                className="press shrink-0 rounded-sm"
              >
                {/* The K mark on a phone, the full reverse logo from `sm` up.
                    Both are the supplied white-on-navy artwork, never recoloured. */}
                <img src={kenafricMarkReverse} alt="" className="h-8 w-auto sm:hidden" />
                <img
                  src={kenafricLogoReverse}
                  alt="Kenafric Beverages & Bottling"
                  className="hidden h-9 w-auto sm:block"
                />
              </Link>

              {crumbs.map((crumb, index) => (
                <React.Fragment key={`${crumb.label}-${index}`}>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 text-white/50",
                      crumb.compactHidden && "hidden sm:block",
                    )}
                    aria-hidden="true"
                  />
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className={cn(
                        CRUMB_TEXT,
                        "press rounded-sm text-white/80 underline-offset-4 hover:text-white hover:underline",
                        crumb.compactHidden && "hidden sm:block",
                      )}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current="page"
                      className={cn(
                        CRUMB_TEXT,
                        "text-white",
                        crumb.compactHidden && "hidden sm:block",
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>

            {trail ? <div className="flex shrink-0 items-center gap-3">{trail}</div> : null}
          </div>
        </div>
      </header>

      <main id="main" className={cn("mx-auto w-full flex-1 px-6 lg:px-8", container, mainClassName)}>
        {children}
      </main>

      <footer className="mt-auto border-t border-neutral-100 bg-white">
        <div className="mx-auto flex items-center justify-center px-6 py-6">
          <a
            href={AIDAPT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Reinvented by Aidapt (opens aidapt.co in a new tab)"
            className="press flex min-h-11 items-center rounded-md px-3 opacity-80 transition-opacity duration-fast hover:opacity-100"
          >
            <img src={reinventedByAidapt} alt="Reinvented by Aidapt" className="h-7 w-auto" />
          </a>
        </div>
      </footer>
    </div>
  );
};

/** The section label that sits at the end of the nav. */
export const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="text-caption font-medium text-white/80">{children}</span>
);

/**
 * A centred notice that fills a page: not found, role closed, service down.
 *
 * The four views that needed one had four copies of the same markup at three
 * different vertical rhythms.
 */
export const PageNotice = ({
  icon: Icon,
  tone = "water",
  title,
  body,
  detail,
  actions,
  titleAs = "h1",
  status,
}: {
  icon: React.ElementType;
  /** `fire` is for a failure, in error red rather than the brand red. */
  tone?: "water" | "fire" | "neutral";
  title: string;
  body: string;
  detail?: string;
  actions?: React.ReactNode;
  titleAs?: "h1" | "h2";
  /** Announces the outcome for a reader who cannot see the page change. */
  status?: boolean;
}) => {
  const Title = titleAs;
  const wash =
    tone === "fire" ? "bg-error-surface" : tone === "neutral" ? "bg-neutral-50" : "bg-navy-50";
  const mark =
    tone === "fire" ? "text-error-text" : tone === "neutral" ? "text-neutral-600" : "text-navy-500";

  return (
    <div className="rounded-xl border border-neutral-100 bg-white px-6 py-16 text-center shadow-sm sm:py-20">
      <div className={cn("mx-auto flex h-12 w-12 items-center justify-center rounded-full", wash)}>
        <Icon className={cn("h-5 w-5", mark)} aria-hidden="true" />
      </div>
      <Title
        className="mt-5 text-h4 font-bold tracking-snug text-neutral-900"
        role={status ? "status" : undefined}
      >
        {title}
      </Title>
      <p className="measure mx-auto mt-2 text-body text-neutral-600">{body}</p>
      {detail ? <p className="mt-4 text-caption text-neutral-500">{detail}</p> : null}
      {actions ? (
        <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
      ) : null}
    </div>
  );
};
