"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useContext, useState } from "react";
import { ListBullets } from "@phosphor-icons/react/dist/ssr/ListBullets";
import { SquaresFour } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { GUIDED_WALKTHROUGH_LABEL, PortfolioActions } from "@/components/ai/PortfolioActions";
import { PreviewGallery, type GalleryEntry, type GalleryLayout } from "@/components/home/PreviewGallery";
import { TabFace } from "@/components/site/TabFace";
import tabStyles from "@/components/site/V2Navigation.module.css";
import { parseFocus, type Discipline } from "@/lib/disciplines";
import { letsWorkPath } from "@/lib/site";

type FeedProps = { entries: GalleryEntry[] };

const galleryViews = [
  { layout: "list", label: "List", icon: ListBullets },
  { layout: "grid", label: "Grid", icon: SquaresFour },
] as const;

function matchingEntries(entries: GalleryEntry[], picks: Discipline[]) {
  return picks.length
    ? entries.filter((entry) => entry.disciplines.some((tag) => picks.includes(tag)))
    : entries;
}

function resultLabel(shown: number, total: number) {
  return `Showing ${shown} of ${total} gallery items`;
}

function FeedView({
  entries,
  selected,
}: FeedProps & {
  selected: Discipline[];
}) {
  const openAction = useContext(PortfolioActions);
  const [layout, setLayout] = useState<GalleryLayout>("grid");
  const shown = matchingEntries(entries, selected);

  return (
    <>
      <div className="home-feed-actions max-w-column">
        <button
          type="button"
          className="home-feed-action press-shrink"
          disabled={!openAction}
          onClick={(event) => openAction?.("walkthrough", event.currentTarget)}
        >
          {GUIDED_WALKTHROUGH_LABEL}
        </button>
        <Link
          className="home-feed-action home-feed-primary press-shrink"
          href={letsWorkPath}
        >
          Let’s work
        </Link>
      </div>

      <div className="mt-15 pt-3">
        <p
          className={selected.length ? "text-muted-readable mb-3" : "sr-only"}
          role="status"
        >
          {selected.length ? resultLabel(shown.length, entries.length) : ""}
        </p>
        {shown.length > 0 ? (
          <>
            <div className={`${tabStyles.tabs} mb-2 font-site-allo text-base`} role="group" aria-label="Gallery layout">
              {galleryViews.map(({ layout: view, label, icon: Icon }) => (
                <button
                  key={view}
                  type="button"
                  className={`${tabStyles.tab} cursor-pointer`}
                  aria-label={label}
                  aria-pressed={layout === view}
                  aria-controls="home-gallery"
                  onClick={() => setLayout(view)}
                >
                  <TabFace icon={<Icon size={16} />} label={label} />
                </button>
              ))}
            </div>
            <PreviewGallery entries={shown} id="home-gallery" layout={layout} />
          </>
        ) : <p>No matching work.</p>}
      </div>
    </>
  );
}

function FilteredFeed(props: FeedProps) {
  const searchParams = useSearchParams();
  // Existing links to a filtered Home still show their saved selection.
  const selected = parseFocus(searchParams.get("feed") ?? "") ?? [];
  return <FeedView {...props} selected={selected} />;
}

export function HomeFeed(props: FeedProps) {
  return (
    <Suspense fallback={<FeedView {...props} selected={[]} />}>
      <FilteredFeed {...props} />
    </Suspense>
  );
}
