"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { TierMark } from "@/components/brand/tier-mark";
import { ProjectPlaceholder } from "@/components/shared/project-placeholder";
import { EmptyState } from "@/components/shared/status-patterns";
import { Link } from "@/i18n/navigation";
import type { Tier } from "@/lib/api/types";
import type {
  FilterSubOption,
  FinalistView,
  ParentView,
  ShortlistView,
  TierView,
} from "@/lib/finalists-view";
import { cn } from "@/lib/utils";
import { categoryArtwork } from "@/lib/website-v2-categories";
import { designProjectCover } from "@/lib/website-v2-projects";

/**
 * How many finalists a parent shows before offering the rest.
 *
 * A real cycle puts thirty in one parent inside one tier. Rendered whole that
 * is a wall that buries every parent after it; the overflow is hidden by class
 * rather than withheld, so every finalist stays in the document, crawlable and
 * findable with the browser's own search.
 */
const VISIBLE = 4;

/**
 * The shortlist itself: three tiers, each grouped parent category then
 * sub-category, with a filter across the category axis.
 *
 * **The filter is asymmetric and that is the whole design.** It narrows which
 * parent categories are shown and never touches the tier axis: choose Type and
 * you get Type's groups inside all three tier sections, each saying what it
 * holds. Tier separation is a judging rule - entries are only ever compared
 * inside their own tier - so it may be read through, never hidden by a control.
 * The same reasoning turned the tier tabs into three shown sections (§1.6
 * `[map-update]`), and this is that rule holding under a feature that could
 * easily have broken it.
 *
 * A client component, which this page otherwise avoids. The reason is narrow:
 * the filter has to change the list *and* the counts that describe it, and a
 * filter whose numbers disagree with its own list is worse than no filter.
 * Everything is still rendered to HTML on first paint, so every finalist and
 * every group is in the document before any script runs - the filter refines
 * content that is already there rather than fetching it.
 *
 * The counts are computed from what is on screen. `2 finalists · 2 groups`
 * under a filter means two that match, not two in total.
 */
/**
 * What the reader has narrowed to. `null` is the whole shortlist.
 *
 * Two axes, one selection: a parent shows everything under it, a sub-category
 * shows one group. The tier is a separate selection with its own control, and
 * the two cross-count each other.
 */
type Selection = { parentId: string; subId: string | null } | null;

export function ShortlistBoard({ view, votingOpen }: { view: ShortlistView; votingOpen: boolean }) {
  const [selection, setSelection] = useState<Selection>(null);
  const [openParentId, setOpenParentId] = useState<string | null>(null);
  const filterBlockRef = useRef<HTMLDivElement>(null);

  const tFilter = useTranslations("finalists.filter");
  const tTier = useTranslations("tier");
  const tFinalists = useTranslations("finalists");
  const selected = selection
    ? (view.options.find((option) => option.id === selection.parentId) ?? null)
    : null;
  const selectedSub =
    selected?.subs.find((sub) => sub.id === selection?.subId) ?? null;

  /**
   * One tier on the page at a time.
   *
   * The three tiers were three stacked sections until 2026-08-27, which put
   * 87% of a 26.6-screen page below the fold - measured, not estimated
   * (§1.6 `[map-update]`). The separation the map protects is intact: all
   * three tiers stay on screen in the selector, named and counted, including
   * a tier a year has none of. What is given up is reading all three
   * shortlists in one scroll.
   *
   * Defaults to the first tier in the model's own order **that has anyone in
   * it**. Plain first-in-order opened 2024 on Students, which that year has
   * none of, so the page landed on an empty state with 3 finalists sitting one
   * click away. Falling through to the first tier keeps a definite answer when
   * a year is empty everywhere.
   */
  const [tierId, setTierId] = useState<Tier>(
    (view.tiers.find((t) => t.finalistCount > 0) ?? view.tiers[0])?.tier,
  );
  const activeTier = view.tiers.find((t) => t.tier === tierId) ?? view.tiers[0];
  const openParent =
    view.options.find((option) => option.id === openParentId) ?? null;

  // One disclosure at a time, dismissed by the same two gestures readers
  // expect from a menu: Escape, or a press anywhere outside the filter block.
  // Keeping this state at board level is also what lets the phone panel live
  // outside the horizontally scrolling row, where it cannot be clipped.
  useEffect(() => {
    if (!openParentId) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenParentId(null);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !filterBlockRef.current?.contains(event.target)
      ) {
        setOpenParentId(null);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openParentId]);

  /**
   * The category counts are the chosen tier's, not the year's.
   *
   * `view.options` carries each parent's total across all three tiers, which
   * was the right number when all three were on the page. With one tier shown
   * it is the wrong one twice over: the bar said 372 while the tier under it
   * said 143, and clicking a category could land on a parent the tier has none
   * of with no warning. A parent the tier does not hold now reads 0, the same
   * way an empty tier does.
   */
  const tierParent = (id: string) =>
    activeTier?.parents.find((parent) => parent.id === id) ?? null;
  const parentCount = (id: string) => tierParent(id)?.finalistCount ?? 0;
  const subCount = (parentId: string, subId: string) =>
    tierParent(parentId)?.finalists.filter((f) => f.subId === subId).length ??
    0;

  const keep = (parent: ParentView) => !selected || parent.id === selected.id;
  /** A sub-category selection narrows the parent to that one group. */
  const narrow = (parent: ParentView): ParentView => {
    if (!selectedSub) return parent;
    const finalists = parent.finalists.filter(
      (f) => f.subId === selectedSub.id,
    );
    return {
      ...parent,
      finalists,
      slates: parent.slates.filter((slate) => slate.id === selectedSub.id),
      finalistCount: finalists.length,
    };
  };

  return (
    <>
      {/* No heading and no vertical air: the label was naming a control that a
          row of category marks and counts already explains, and the padding was
          holding the shortlist a screen further down.

          Cream, and the cells are cream too, so the band and the bar are one
          ground and the hairlines are what divide it - a single warm slab
          between the navy hero and the white shortlist. Cream is an established
          section ground on this build (`become-partner`, `award-levels`), not a
          colour invented for this bar. It replaced the header's own navy, which
          docked the bar to the hero but left the selected cell reading as a
          hole rather than a choice.

          The first tier section's own top rule draws the boundary beneath. */}
      {/* Tier and category are one cream slab now, not two bands, and the two
          rows are deliberately NOT the same shape.

          They were: both stacked a mark, a large count and a name, so eleven
          cells read as one control at two scales rather than as two axes. Worse,
          the unselected tier cells sat on navy with no boundaries - you could
          not see there were three - while the selected one was cream, the exact
          ground of the row beneath it, so the chosen tier merged downward.

          So the tier is a **switch**: three chips, inline, sized to their words,
          the count trailing at caption scale rather than leading at display
          scale. The category stays the **filter** it was: a full-width grid of
          equal cells with sub-menus. One is a line of choices, the other a grid
          of them, and blue means chosen on both.

          The tier count no longer competes with "All categories", which prints
          the same figure one row down - it is the same fact, and only one of
          them needs to be loud. */}
      {/* One sticky slab from `lg` up, not two sections in flow.
          The shortlist runs 11 screens; a filter that scrolls away means
          scrolling back to the top to change it. It docks under the fixed
          chrome - the announcement bar is 2.5rem and the rail 4.5rem plus its
          hairline - and the two rows travel together, because they are one
          control.
          In flow below `lg`: on a phone the slab is a third of the viewport,
          and a filter that eats a third of every screen is worse than one you
          scroll back to. */}
      <div
        ref={filterBlockRef}
        data-filterblock
        // A hairline at the foot, so the slab has an edge to sit on when it is
        // over the shortlist rather than above it. Harmless in flow, where the
        // first tier heading follows on white anyway.
        /* Offset from `--chrome-h`, not from a hard-coded 2.5rem + 4.5rem.
             The announcement bar is 2.5rem **when there is an announcement** and
             renders nothing when there is not, and `site-frame.tsx` already
             publishes exactly that: `--chrome-h` is `calc(0rem + 4.5rem)` with
             no bar and `calc(2.5rem + 4.5rem)` with one. Hard-coding the bar
             parked this band 40px below the header on every page where no
             announcement was live, with the content scrolling through the gap.
             The fixture's only announcement expired on 2026-08-30, so the site
             had been in that state since. */
        className="border-b border-navy-900/15 lg:sticky lg:top-[calc(var(--chrome-h)+1px)] lg:z-30"
      >
        {view.tiers.length > 1 ? (
          <section className="bg-white">
            <div className="page-shell">
              <ul
                data-tierbar
                aria-label={tFinalists("tier.label")}
                className="-mx-4 flex items-center gap-7 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
              >
                {view.tiers.map((t) => {
                  const count = t.parents
                    .filter(keep)
                    .map(narrow)
                    .reduce((n, parent) => n + parent.finalistCount, 0);
                  const active = t.tier === tierId;
                  return (
                    <li key={t.tier} className="flex">
                      <button
                        type="button"
                        onClick={() => {
                          setTierId(t.tier);
                          setOpenParentId(null);
                        }}
                        aria-pressed={active}
                        className={cn(
                          "v2-tier-tab flex shrink-0 items-center gap-2.5 whitespace-nowrap border-b-2 py-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
                          active
                            ? "border-navy-900 text-navy-900"
                            : "border-transparent text-navy-600 hover:text-navy-900",
                        )}
                      >
                        <span aria-hidden className="v2-final-tier-pixel" data-tier={t.tier} />
                        {/* The tier is the page's subject, so it is set a step
                          above the category filter under it - `text-h4`
                          against `text-coord`. That size difference is what
                          now separates the two axes; it used to be two grounds
                          and two kinds of box. */}
                        <span className="v2-tier-tab-copy contents">
                          <span className="text-h4">{tTier(t.tier)}</span>
                          <span className="v2-tier-total font-data text-caption tabular-nums text-navy-600" aria-label={tFinalists("index.finalists", { count })}>
                            {tFinalists("index.finalists", { count })}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}

        {view.options.length > 1 ? (
          <section className="bg-white">
            <div className="page-shell">
              {/* A line, not a grid. The grid forced every category to the same
                width whatever its name, needed a column count that had to be
                computed per year, and left empty tracks on a short year. A row
                that scrolls needs none of that and reads as one sentence of
                choices. */}
              <ul
                aria-label={tFilter("label")}
                // Scrolls on a phone, WRAPS from `sm` up. Scrolling at every
                // width put "Layout" off the end of a 1440 screen with nothing
                // to say it was there - on a desktop that is worse than the grid
                // this replaced, which at least showed every category at once.
                className="v2-final-filter-row -mx-4 flex items-center overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
              >
                <li className="flex shrink-0">
                  <FilterCell
                    active={!selected}
                    onSelect={() => {
                      setSelection(null);
                      setOpenParentId(null);
                    }}
                    parentId={null}
                    name={tFilter("all")}
                    count={activeTier?.finalistCount ?? 0}
                    subs={[]}
                    selectedSubId={null}
                    onSelectSub={() => setSelection(null)}
                    open={false}
                    onOpenChange={() => setOpenParentId(null)}
                  />
                </li>
                {view.options.map((option) => (
                  <li key={option.id} className="flex shrink-0">
                    <FilterCell
                      active={selected?.id === option.id}
                      onSelect={() => {
                        setSelection({ parentId: option.id, subId: null })
                      }}
                      parentId={option.id}
                      name={option.name}
                      count={parentCount(option.id)}
                      subs={option.subs.map((sub) => ({
                        ...sub,
                        count: subCount(option.id, sub.id),
                      }))}
                      selectedSubId={
                        selection?.parentId === option.id
                          ? selection.subId
                          : null
                      }
                      onSelectSub={(subId) => {
                        setSelection({ parentId: option.id, subId });
                        setOpenParentId(null);
                      }}
                      open={openParentId === option.id}
                      onOpenChange={(open) =>
                        setOpenParentId(open ? option.id : null)
                      }
                    />
                  </li>
                ))}
              </ul>

              {/* On a phone the category row must scroll sideways, and CSS
                  scroll containers clip absolutely positioned descendants on
                  the other axis too. The old submenu was opening — its
                  chevron even rotated — but it existed below the clipped edge.
                  Render the active submenu as a sibling of the scroller on
                  small screens; desktop keeps the compact anchored menu. */}
              {openParent?.subs.length ? (
                <div
                  data-mobile-subpanel={openParent.id}
                  className="-mx-4 border-t border-navy-900/12 bg-[#f3f3f9] px-4 py-2 sm:hidden"
                >
                  <SubcategoryChoices
                    name={openParent.name}
                    subs={openParent.subs.map((sub) => ({
                      ...sub,
                      count: subCount(openParent.id, sub.id),
                    }))}
                    selectedSubId={
                      selection?.parentId === openParent.id
                        ? selection.subId
                        : null
                    }
                    onSelectSub={(subId) => {
                      setSelection({ parentId: openParent.id, subId });
                      setOpenParentId(null);
                    }}
                    onSelectParent={() => {
                      setSelection({ parentId: openParent.id, subId: null });
                      setOpenParentId(null);
                    }}
                    className="shadow-none"
                  />
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>

      {activeTier ? (
        <TierSection
          votingOpen={votingOpen}
          key={`${activeTier.tier}:${selection?.parentId ?? ""}:${selection?.subId ?? ""}`}
          tier={activeTier}
          parents={activeTier.parents.filter(keep).map(narrow)}
          filterName={selectedSub?.name ?? selected?.name ?? null}
          labels={{
            name: tTier(activeTier.tier),
            finalists: (count: number) =>
              tFinalists("index.finalists", { count }),
            slates: (count: number) => tFinalists("index.slates", { count }),
            emptyTitle: tFinalists("tier.empty.title"),
            emptyBody: tFinalists("tier.empty.description"),
            noMatchTitle: tFinalists("tier.noMatch.title"),
            noMatchBody: (category: string) =>
              tFinalists("tier.noMatch.description", { category }),
          }}
        />
      ) : null}
    </>
  );
}

/**
 * One category, and the sub-categories inside it.
 *
 * The cell filters to its parent on click. The panel beneath it lists that
 * parent's sub-categories with their own counts, so a reader can narrow to a
 * single group without first loading the parent and hunting for it.
 *
 * **It opens on hover and on focus, and that pairing is the accessibility of
 * it.** A panel that answers only to a pointer is unreachable by keyboard and
 * absent on touch. A tap filters to the parent and reveals its sub-categories,
 * one gesture doing the obvious two things. Escape and an outside press dismiss
 * it, and it stays open while the pointer is inside it, which is what WCAG
 * 1.4.13 asks of content shown on hover.
 */
function FilterCell({
  active,
  onSelect,
  parentId,
  name,
  count,
  subs,
  selectedSubId,
  onSelectSub,
  open,
  onOpenChange,
}: {
  active: boolean;
  onSelect: () => void;
  /** `null` is the whole set. */
  parentId: string | null;
  name: string;
  count: number;
  subs: FilterSubOption[];
  selectedSubId: string | null;
  onSelectSub: (subId: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const format = useFormatter();

  return (
    <div
      className="relative flex w-full"
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(min-width: 640px)").matches &&
          subs.length
        ) {
          onOpenChange(true);
        }
      }}
      onPointerLeave={(event) => {
        // A narrow layout always uses the persistent, full-width disclosure,
        // including in desktop device emulators that still report a mouse.
        // Treating that emulated pointer as desktop hover made the panel close
        // as soon as the result list reflowed beneath it.
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(min-width: 640px)").matches
        ) {
          onOpenChange(false);
        }
      }}
      onFocus={() => {
        if (subs.length) onOpenChange(true);
      }}
      onBlur={(event) => {
        // On mobile the visible submenu is a sibling of this cell, but it is
        // still inside the shared filter block. Moving focus into that panel
        // must not close it before the option's click can land.
        const block = event.currentTarget.closest("[data-filterblock]");
        if (!block?.contains(event.relatedTarget as Node)) onOpenChange(false);
      }}
    >
      <button
        type="button"
        onClick={() => {
          onSelect();
          if (subs.length) onOpenChange(true);
        }}
        aria-pressed={active}
        aria-expanded={subs.length ? open : undefined}
        className={cn(
          // **No cell.** Three passes at this bar built it out of filled cells
          // - cream, white on hover, blue when chosen - and each pass got the
          // same note back, because the problem was never which colours the
          // cells were. Eleven boxes, eleven large figures and two saturated
          // blues made a control that competed with the shortlist it exists to
          // narrow. A filter should be quieter than its results.
          //
          // So the cell is a line of type. Chosen is blue with a rule under it,
          // the way a chosen thing is marked in print; hover only warms the
          // text. Nothing is filled and nothing is boxed.
          "v2-final-filter-chip flex min-h-11 shrink-0 touch-manipulation items-center whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
          active
            ? "border-blue-700 text-blue-700"
            : "border-transparent text-navy-600 hover:text-navy-900",
        )}
      >
        {/* The mark replaced the two-letter code. The code is the group's key
            and belongs on a group - a coordinate, a slate head - not on a
            control, where it was a second name for a category already spelled
            out beside it. */}
                  <span aria-hidden className="v2-final-filter-pixel" style={{backgroundColor:parentId ? categoryArtwork[parentId]?.color ?? "#2123bc" : "#ccff00"}} />
        <span className="font-display text-coord uppercase">{name}</span>
        {/* The count trails, small and quiet. It led at `text-h4` on every one
            of eleven cells, which is what made the bar read as a dashboard. */}
        <span
          className={cn(
            "font-data text-caption tabular-nums",
            active ? "text-blue-700/70" : "text-navy-600",
          )}
        >
          {format.number(count)}
        </span>
        {/* Only on cells that open. "All categories" has no sub-categories and
            gets no chevron - an indicator on a control that does nothing is
            worse than none. */}
        {subs.length ? (
          <ChevronDown
            aria-hidden
            className={cn(
              "size-3.5 shrink-0 opacity-70 transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        ) : null}
      </button>

      {/* Inside the same wrapper the pointer entered, so it can travel from the
          cell into the panel without it closing under the cursor - what WCAG
          1.4.13 means by hoverable. `hidden` rather than a class, so a closed
          panel leaves the accessibility tree as well as the screen. */}
      {subs.length ? (
        <div
          data-subpanel={parentId ?? undefined}
          hidden={!open}
          className="absolute top-full z-20 hidden min-w-full sm:block"
        >
          <SubcategoryChoices
            name={name}
            subs={subs}
            selectedSubId={selectedSubId}
            onSelectSub={(subId) => {
              onSelectSub(subId);
              onOpenChange(false);
            }}
            onSelectParent={() => {
              onSelect();
              onOpenChange(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function SubcategoryChoices({
  name,
  subs,
  selectedSubId,
  onSelectSub,
  onSelectParent,
  className,
}: {
  name: string;
  subs: FilterSubOption[];
  selectedSubId: string | null;
  onSelectSub: (subId: string) => void;
  onSelectParent: () => void;
  className?: string;
}) {
  const format = useFormatter();
  const tFilter = useTranslations("finalists.filter");

  return (
    <ul
      className={cn(
        "mt-px flex flex-col gap-px bg-navy-900/15 shadow-[0_10px_30px_-12px_rgba(1,9,38,0.45)]",
        className,
      )}
    >
      {subs.map((sub) => (
        <li key={sub.id} className="flex">
          <button
            type="button"
            onClick={() => onSelectSub(sub.id)}
            aria-pressed={selectedSubId === sub.id}
            className={cn(
              "flex min-h-11 w-full touch-manipulation items-baseline justify-between gap-6 whitespace-nowrap px-4 py-3 text-start font-sans text-body-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 sm:px-5",
              selectedSubId === sub.id
                ? "bg-blue-700 text-cream-100"
                : "bg-white text-navy-900 hover:bg-cream-100",
            )}
          >
            <span>{sub.name}</span>
            <span className="font-sans tabular-nums">
              {format.number(sub.count)}
            </span>
          </button>
        </li>
      ))}
      <li className="flex">
        <button
          type="button"
          onClick={onSelectParent}
          className="min-h-11 w-full touch-manipulation bg-white px-4 py-3 text-start font-sans text-body-sm text-navy-600 transition-colors hover:bg-cream-100 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 sm:px-5"
        >
          {tFilter("allOf", { category: name })}
        </button>
      </li>
    </ul>
  );
}

function TierSection({
  tier,
  parents,
  filterName,
  labels,
  votingOpen,
}: {
  tier: TierView;
  parents: ParentView[];
  filterName: string | null;
  votingOpen: boolean;
  labels: {
    name: string;
    finalists: (count: number) => string;
    slates: (count: number) => string;
    emptyTitle: string;
    emptyBody: string;
    noMatchTitle: string;
    noMatchBody: (category: string) => string;
  };
}) {
  const t = useTranslations("finalists.slate");
  const [limit, setLimit] = useState(VISIBLE);
  const [parentOptions, setParentOptions] = useState<Record<string, { expanded: boolean; groupId: string | null }>>({});
  const optionsFor = (id: string) => parentOptions[id] ?? { expanded: false, groupId: null };
  const updateOptions = (id: string, options: { expanded: boolean; groupId: string | null }) =>
    setParentOptions((previous) => ({ ...previous, [id]: options }));
  const available = (parent: ParentView) =>
    parent.slates.find((slate) => slate.id === optionsFor(parent.id).groupId)?.finalists.length ?? parent.finalists.length;
  const total = parents.reduce((sum, parent) => sum + available(parent), 0);
  const shown = parents.reduce((sum, parent) => {
    const count = available(parent);
    return sum + (optionsFor(parent.id).expanded ? count : Math.min(count, limit));
  }, 0);
  const shownFinalists = parents.reduce(
    (n, parent) => n + parent.finalistCount,
    0,
  );
  // Distinct sub-categories on screen. The blocks that used to make them
  // countable are gone, but the number is still the honest shape of a tier.
  const shownSlates = parents.reduce(
    (n, parent) => n + parent.slates.length,
    0,
  );

  return (
    <section
      /* The id stays although nothing in the app links to it: a tier is a real,
         nameable subsection of a year's shortlist and a reader may reasonably
         share one. `scroll-mt` keeps an incoming deep link clear of the rail. */
      id={`tier-${tier.tier}`}
      className="v2-layout-grid scroll-mt-28 border-t border-navy-900/12 bg-white text-navy-900 md:scroll-mt-32"
    >
      <div className="page-shell section-y">
        {votingOpen && <p className="v2-finalist-vote-note text-body-sm text-navy-600">{t("privateVotes")}</p>}
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 lg:sr-only">
          {/* The mark sits on the tier itself. It identifies, it does not rank:
              same size, weight and colour on all three, only the glyph
              differing. See `TierMark`. */}
          <div className="flex items-center gap-4">
            <TierMark tier={tier.tier} className="size-8 text-navy-600" />
            <h2 className="text-h1 text-balance">{labels.name}</h2>
          </div>
          <p className="font-display text-coord uppercase text-navy-600">
            {labels.finalists(shownFinalists)} · {labels.slates(shownSlates)}
          </p>
        </div>

        {parents.length === 0 ? (
          /* Two different absences, and they are not the same sentence. A tier
             nobody was shortlisted in this year is a fact about the year; a
             tier holding nothing in the chosen category is a fact about the
             filter, and saying the first when the second is true would be
             false. */
          <EmptyState
            className="mt-10"
            title={filterName ? labels.noMatchTitle : labels.emptyTitle}
            description={
              filterName ? labels.noMatchBody(filterName) : labels.emptyBody
            }
          />
        ) : (
          <div className="v2-finalist-groups mt-12 space-y-16 lg:mt-14 lg:space-y-24">
            {parents.map((parent) => (
              <ParentBand key={parent.id} parent={parent} votingOpen={votingOpen}
                limit={limit} options={optionsFor(parent.id)} onOptions={(options) => updateOptions(parent.id, options)} />
            ))}
            <div className="v2-finalist-load-more flex flex-col items-start gap-3">
              <p aria-live="polite" className="text-caption font-semibold uppercase text-navy-600">{t("showing", { shown, total })}</p>
              {shown < total && <button type="button" onClick={() => setLimit((previous) => previous + VISIBLE)}
                className="min-h-12 border border-navy-900 px-6 font-display text-coord font-bold uppercase text-navy-900 transition-colors hover:bg-navy-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2">
                {t("loadMore")}
              </button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ParentBand({ parent, votingOpen, limit, options, onOptions }: {
  parent: ParentView;
  votingOpen: boolean;
  limit: number;
  options: { expanded: boolean; groupId: string | null };
  onOptions: (options: { expanded: boolean; groupId: string | null }) => void;
}) {
  const tParent = useTranslations("finalists");
  const tFilter = useTranslations("finalists.filter");
  const format = useFormatter();
  const { expanded, groupId } = options;
  const activeGroup = parent.slates.find(slate=>slate.id===groupId);
  const finalists = activeGroup?.finalists ?? parent.finalists;

  // Disclosure sits on the parent now that its sub-categories are one list.
  const overflow = finalists.length - limit;
  // Lead the preview with projects that have artwork. The complete group
  // retains its original order and neither view is sorted by vote count.
  const hasCover = (entry: FinalistView) => Boolean(entry.cover || designProjectCover(entry.slug));
  const visible = expanded ? finalists : [
    ...finalists.filter(hasCover),
    ...finalists.filter((entry) => !hasCover(entry)),
  ].slice(0, limit);
  const preview = !expanded && limit === VISIBLE;

  return (
    <section data-parent={parent.id} className="v2-finalist-group" style={{
      "--category-tint": categoryArtwork[parent.id]?.color ?? "var(--color-blue-700)",
    } as React.CSSProperties}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-3 text-h3 uppercase">
            <span aria-hidden className="size-2 bg-[var(--category-tint)]" />
            {parent.name}
          </h3>
          <p className="mt-2 font-display text-coord uppercase text-navy-600">
            {tParent("index.finalists", { count: finalists.length })} ·{" "}
            {tParent("index.slates", { count: activeGroup ? 1 : parent.slates.length })}
          </p>
        </div>
        {(overflow > 0 || expanded) && (
          <button type="button" onClick={() => onOptions({ groupId, expanded: !expanded })} aria-expanded={expanded}
            aria-controls={`finalists-${parent.finalists[0]?.id}`}
            className="flex min-h-11 items-center gap-2 font-display text-coord uppercase underline-offset-4 hover:underline">
            {expanded ? tParent("slate.showFewer") : tParent("slate.showAll", { count: finalists.length })}
            <ChevronDown aria-hidden className={cn("size-4", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      {parent.slates.length > 1 && <div className="v2-final-group-pills" role="group" aria-label={parent.name}>
        <button type="button" aria-pressed={!activeGroup} onClick={()=>onOptions({groupId:null, expanded:false})}>{tFilter("allGroups")} <span>{format.number(parent.finalists.length)}</span></button>
        {parent.slates.map(slate=><button key={slate.id} type="button" aria-pressed={activeGroup?.id===slate.id} onClick={()=>onOptions({groupId:slate.id, expanded:false})}>{slate.name} <span>{format.number(slate.finalists.length)}</span></button>)}
      </div>}
      <ul id={`finalists-${parent.finalists[0]?.id}`} className={cn("grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3", preview && "v2-finalist-preview")} data-peek={preview && visible.length >= 4 ? "" : undefined} onScroll={(event) => {
        const list = event.currentTarget;
        list.toggleAttribute("data-preview-scrolled", Math.abs(list.scrollLeft) > 2);
      }}>
        {visible.map((finalist) => (
          <li key={finalist.id} className="min-w-0">
            <FinalistCard finalist={finalist} votingOpen={votingOpen} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function FinalistCard({ finalist, votingOpen }: { finalist: FinalistView; votingOpen: boolean }) {
  const tProject = useTranslations("project");
  const tVote = useTranslations("vote");
  const tCommon = useTranslations("common");
  const contentDir = finalist.contentLanguage === "ar" ? "rtl" : "ltr";
  const cover = designProjectCover(finalist.slug) ?? finalist.cover;

  return (
    <Link href={`/projects/${finalist.slug}`} data-sub={finalist.subId}
      className="group flex h-full min-w-0 flex-col bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist">
        {cover ? (
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 24vw, (min-width: 640px) 42vw, 90vw"
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
        ) : (
          <ProjectPlaceholder slug={finalist.slug} title={finalist.title} parentId={finalist.parentId} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 pt-4">
        <h4 className="text-h4 uppercase group-hover:underline"><bdi lang={finalist.contentLanguage} dir={contentDir}>{finalist.title}</bdi></h4>
        <p className="text-body-sm text-navy-600">{finalist.maker ? tProject("by", { name: finalist.maker }) : finalist.country} · {finalist.subName}</p>
        <p className="line-clamp-2 text-body-sm text-navy-600"><bdi lang={finalist.contentLanguage} dir={contentDir}>{finalist.description}</bdi></p>
        {finalist.votes !== null && !votingOpen && (
          <p className="text-caption text-navy-600" data-public-finalist-vote-count>{tVote("votes", { count: finalist.votes })}</p>
        )}
        <span className="v2-finalist-link mt-auto flex min-h-12 items-center justify-center gap-2 px-4 font-display text-coord uppercase">
          {votingOpen ? tVote("voteShort") : tCommon("viewDetails")}
          <ArrowRight aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
        </span>
      </div>
    </Link>
  );
}
