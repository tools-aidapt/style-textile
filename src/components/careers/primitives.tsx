import * as React from "react";
import { CalendarClock, ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Overline. The only place uppercase is allowed, and it tracks wide. */
export const Eyebrow = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <p className={cn("text-overline font-semibold uppercase text-red-600", className)}>{children}</p>
);

/** Second-level heading: Montserrat 700, the card and section title. */
export const SectionHeading = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <h3 className={cn("text-h5 font-bold tracking-snug text-neutral-900", className)}>
    {children}
  </h3>
);

/** A labelled fact. Renders nothing without a value, so grids stay tight. */
export const Fact = ({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  className?: string;
}) => {
  if (!value) return null;
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-caption text-neutral-600">{label}</dt>
        <dd className="mt-0.5 break-words font-medium text-neutral-900">{value}</dd>
      </div>
    </div>
  );
};

/**
 * Chip. `tone="water"` earns the navy wash for role attributes; `neutral` is
 * the default, because a surface earns colour by meaning.
 */
export const Chip = ({
  children,
  icon: Icon,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  icon?: LucideIcon;
  tone?: "neutral" | "water" | "wood";
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-caption font-medium",
      tone === "neutral" && "bg-neutral-50 text-neutral-700",
      tone === "water" && "bg-navy-50 text-navy-500",
      tone === "wood" && "bg-success-surface text-success-text",
      className,
    )}
  >
    {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
    {children}
  </span>
);

/**
 * The application deadline, with how long is left. Red only when it is the
 * last day — the one moment the deadline is worth a spark.
 */
export const DeadlineChip = ({ date, note }: { date: string; note?: string }) => (
  <span
    className={cn(
      "inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-2xl px-3 py-1 text-caption font-medium",
      note === "Closes today" ? "bg-error-surface text-error-text" : "bg-neutral-50 text-neutral-700",
    )}
  >
    {/* Each piece stays whole, so a narrow phone breaks between "Apply by
        date" and the note instead of inside the date. */}
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Apply by <span className="tabular-nums">{date}</span>
    </span>
    {note ? <span className="whitespace-nowrap text-neutral-500">· {note}</span> : null}
  </span>
);

const PROSE_BULLET = /^\s*[•·▪‣]\s*|^\s*[-*–]\s+/;

/**
 * Long-form copy held to the reading measure.
 *
 * ClickUp text fields arrive hard-wrapped at around 78 characters, so
 * preserving newlines verbatim broke sentences mid-clause. Single newlines are
 * joined into flowing copy; a blank line still starts a new paragraph, and a
 * run of bullet lines still renders as a list.
 */
export const Prose = ({ children, className }: { children: string; className?: string }) => {
  const groups = children
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((group) => group.split("\n").filter((line) => line.trim()))
    .filter((lines) => lines.length > 0);

  return (
    <div className={cn("space-y-4 text-neutral-700", className)}>
      {groups.map((lines, i) => {
        const bullets = lines.filter((l) => PROSE_BULLET.test(l));

        if (bullets.length === lines.length) {
          return (
            <ul key={i} className="space-y-2">
              {lines.map((line, j) => (
                <li key={j} className="border-l-2 border-neutral-200 pl-4 text-body leading-relaxed">
                  {line.replace(PROSE_BULLET, "").trim()}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={i} className="text-body leading-relaxed">
            {lines.map((l) => l.trim()).join(" ")}
          </p>
        );
      })}
    </div>
  );
};

/**
 * A forward affordance. The chevron means from > to, so it always points
 * right and slides right on hover — motion carries the eye forward.
 */
export const ForwardLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-navy-500">
    {children}
    <ChevronRight
      className="h-4 w-4 transition-transform duration-base ease-chevron group-hover:translate-x-1"
      aria-hidden="true"
    />
  </span>
);

/**
 * A self-contained content tile.
 *
 * `plain` is the default white surface. `sweep` is a flat neutral tint for a
 * quieter tile. `flow` is a flat navy 50 ground with a navy bar on its top
 * edge; it is the one landmark moment on a view, so use it once. No gradients.
 */
export const Panel = ({
  eyebrow,
  title,
  tone = "plain",
  children,
  className,
}: {
  eyebrow?: string;
  title?: string;
  tone?: "plain" | "sweep" | "flow";
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-lg border shadow-sm",
      tone === "plain" && "border-neutral-100 bg-white",
      tone === "sweep" && "surface-sweep-light border-neutral-100",
      tone === "flow" && "surface-flow-light border-neutral-100",
      className,
    )}
  >
    <div className="relative z-10 flex h-full flex-col p-5 sm:p-6">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      {title ? <SectionHeading className={eyebrow ? "mt-2" : undefined}>{title}</SectionHeading> : null}
      <div className={title || eyebrow ? "mt-4" : undefined}>{children}</div>
    </div>
  </div>
);

/** Page section: an overline, a heading, and generous room to breathe. */
export const Section = ({
  eyebrow,
  title,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={cn("space-y-4", className)}>
    {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
    <SectionHeading>{title}</SectionHeading>
    {children}
  </section>
);
