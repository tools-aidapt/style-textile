import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Briefcase, RotateCcw, RotateCw, Search, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageNotice, PageShell, SectionLabel } from "@/components/AppShell";
import { Eyebrow } from "./primitives";
import { FilterDrawer } from "./FilterDrawer";
import { PositionCard } from "./PositionCard";
import { matchesQuery, type Position } from "./position";

const ALL = "all";

/** A filter dropdown at rest: bordered like the search beside it, warming on hover. */
const TRIGGER =
  "h-12 rounded-lg border-input bg-white text-body-sm shadow-xs transition-[border-color,background-color,box-shadow] duration-fast hover:border-navy-200 hover:bg-navy-50/40 focus:ring-2 focus:ring-navy-100";

/** A dropdown holding a choice says so — the filter is on. */
const TRIGGER_ACTIVE = "border-navy-300 bg-navy-50 font-medium text-navy-800";

/**
 * Skeletons, not a spinner — the page keeps its shape while data lands.
 *
 * The blocks mirror a real card's rhythm (title, company, chips, facts,
 * footer) so the switch to live content is a fill rather than a reflow.
 */
const LoadingGrid = () => (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" aria-hidden="true">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="flex min-h-[19rem] flex-col rounded-lg border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="h-3 w-16 rounded-sm bg-neutral-50" />
        <div className="mt-3 h-5 w-3/4 rounded-sm bg-neutral-100" />
        <div className="mt-3 h-4 w-1/2 rounded-sm bg-neutral-50" />
        <div className="mt-4 flex gap-2">
          <div className="h-7 w-24 rounded-pill bg-neutral-50" />
          <div className="h-7 w-20 rounded-pill bg-neutral-50" />
        </div>
        <div className="mt-5 space-y-2.5">
          <div className="h-4 w-full rounded-sm bg-neutral-50" />
          <div className="h-4 w-2/3 rounded-sm bg-neutral-50" />
        </div>
        <div className="mt-auto border-t border-neutral-100 pt-4">
          <div className="h-4 w-20 rounded-sm bg-neutral-50" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * The open-roles board: hero, a docked filter bar, then the grid.
 *
 * Filtering is client-side over the positions already fetched — no extra
 * requests, and the webhook stays a plain read-only endpoint.
 */
const NARROW = "(max-width: 639px)";

/** True on a phone, where the long search hint would be clipped. */
const useNarrow = () =>
  useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== "function") return () => undefined;
      const media = window.matchMedia(NARROW);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => typeof window.matchMedia === "function" && window.matchMedia(NARROW).matches,
    () => false,
  );

export const PositionsBoard = ({
  positions,
  isLoading,
  isUnavailable,
  onRetry,
}: {
  positions: Position[];
  isLoading: boolean;
  isUnavailable: boolean;
  onRetry: () => void;
}) => {
  const narrow = useNarrow();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<string>(ALL);
  const [positionType, setPositionType] = useState<string>(ALL);

  const departments = useMemo(
    () => Array.from(new Set(positions.map((p) => p.department).filter(Boolean) as string[])).sort(),
    [positions],
  );
  const positionTypes = useMemo(
    () => Array.from(new Set(positions.map((p) => p.positionType).filter(Boolean) as string[])).sort(),
    [positions],
  );

  const visible = useMemo(
    () =>
      positions.filter(
        (p) =>
          matchesQuery(p, query) &&
          (department === ALL || p.department === department) &&
          (positionType === ALL || p.positionType === positionType),
      ),
    [positions, query, department, positionType],
  );

  // "/" jumps to the search from anywhere on the board, unless already typing
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeFilters =(department !== ALL ? 1 : 0) + (positionType !== ALL ? 1 : 0);
  const isFiltered = query.trim() !== "" || activeFilters > 0;
  const clearFilters = () => {
    setQuery("");
    setDepartment(ALL);
    setPositionType(ALL);
  };
  const clearSelects = () => {
    setDepartment(ALL);
    setPositionType(ALL);
  };

  const hasResults = !isLoading && !isUnavailable && positions.length > 0;
  const canFilter = departments.length > 1 || positionTypes.length > 1;

  const count = (
    <p
      className="shrink-0 text-body-sm text-neutral-600"
      role="status"
      aria-live="polite"
    >
      <span className="font-medium tabular-nums text-neutral-900">{visible.length}</span>{" "}
      {visible.length === 1 ? "role" : "roles"}
      {isFiltered ? ` of ${positions.length}` : ""}
    </p>
  );

  return (
    <PageShell trail={<SectionLabel>Careers</SectionLabel>} mainClassName="pb-16">
      {/* A flat navy hero with white Montserrat type. The vertical rhythm is
          tighter on a phone: this used to fill the viewport and push every
          role, the thing the page is for, below the fold. Red text is never
          set on navy, so the eyebrow here is a light navy tint. */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-navy-500 shadow-brand lg:mt-8">
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <Eyebrow className="text-navy-200">Careers at KENAFRIC</Eyebrow>
          <h1 className="mt-2.5 text-h3 font-extrabold tracking-tight text-white sm:text-h2">Open roles</h1>
          <p className="mt-3 max-w-[52ch] text-body-lg text-navy-100">
            Browse live positions across Kenafric and apply online.
          </p>
        </div>
      </section>

      {/*
        The filter bar docks under the nav instead of scrolling away.

        It used to sit in the flow, so by the third row of a full board the
        search field and both filters were off-screen and the only way back to
        them was to scroll to the top. As a floating layer it is a thick
        material with the grid passing beneath — bigger surfaces read thicker —
        and it holds the result count, which was previously an orphaned line
        of text nobody connected to the controls above it.
      */}
      {hasResults ? (
        <div className="sticky top-[4.5rem] z-raised mt-6">
          <div className="chrome-float rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="group/search relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 transition-colors duration-fast group-focus-within/search:text-navy-600"
                aria-hidden="true"
              />
              <Input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={narrow ? "Search roles" : "Search by title, company or department"}
                aria-label="Search roles"
                className={cn(
                  "h-12 rounded-lg border-input bg-white pl-10 shadow-xs transition-[border-color,box-shadow] duration-fast hover:border-navy-200 focus-visible:border-navy-300 focus-visible:ring-2 focus-visible:ring-navy-100",
                  query ? "pr-10" : "pr-3 sm:pr-16",
                )}
              />
              {/* Clearing a search by selecting the text and deleting it is
                  work the control should do */}
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="press absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                // The keyboard way in, said where the eye already is
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-sm border border-neutral-200 bg-neutral-50 px-1.5 text-caption text-neutral-500 sm:block">
                  /
                </kbd>
              )}
            </div>

            {/* Below lg the same filters live in a drawer, one tap away */}
            {canFilter ? (
              <div className="lg:hidden">
                <FilterDrawer
                  departments={departments}
                  positionTypes={positionTypes}
                  department={department}
                  positionType={positionType}
                  onDepartmentChange={setDepartment}
                  onPositionTypeChange={setPositionType}
                  activeCount={activeFilters}
                  onClear={clearSelects}
                />
              </div>
            ) : null}

            <div className="hidden items-center gap-2.5 lg:flex">
              {departments.length > 1 ? (
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger
                    className={cn(TRIGGER, "w-56", department !== ALL && TRIGGER_ACTIVE)}
                    aria-label="Filter by department"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Users className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>All departments</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              {positionTypes.length > 1 ? (
                <Select value={positionType} onValueChange={setPositionType}>
                  <SelectTrigger
                    className={cn(TRIGGER, "w-52", positionType !== ALL && TRIGGER_ACTIVE)}
                    aria-label="Filter by position type"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Briefcase className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>All types</SelectItem>
                    {positionTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              {isFiltered ? (
                <Button variant="ghost" onClick={clearFilters} className="h-11 text-neutral-600 hover:text-neutral-900">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset
                </Button>
              ) : null}
            </div>

            <div className="ml-auto hidden shrink-0 rounded-pill bg-navy-50 px-3.5 py-1.5 sm:block">
              {count}
            </div>
          </div>

          </div>

          {/* On a phone the bar has no room for the count, so it sits just
              below rather than being dropped */}
          <div className="mt-2 px-1 sm:hidden">{count}</div>
        </div>
      ) : null}

      <div className="mt-6">
        {isLoading ? (
          <>
            <p className="sr-only" role="status">
              Loading open roles
            </p>
            <LoadingGrid />
          </>
        ) : isUnavailable ? (
          <PageNotice
            icon={Briefcase}
            tone="neutral"
            titleAs="h2"
            title="We couldn't load open roles"
            body="The listing service did not respond. Try again, and if it keeps failing, come back shortly."
            actions={
              <Button variant="secondary" onClick={onRetry}>
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Try again
              </Button>
            }
          />
        ) : positions.length === 0 ? (
          <PageNotice
            icon={Briefcase}
            titleAs="h2"
            title="No open roles right now"
            body="Nothing is live at the moment. New requisitions appear here as soon as they are approved."
          />
        ) : visible.length === 0 ? (
          <PageNotice
            icon={Search}
            tone="neutral"
            titleAs="h2"
            title="No roles match those filters"
            body="Try a broader search, or clear the filters to see everything that is open."
            actions={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {visible.map((position) => (
              <PositionCard key={position.id} position={position} />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
};
