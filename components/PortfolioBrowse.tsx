"use client";

import type { Icon } from "@phosphor-icons/react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { ChatCircleDots } from "@phosphor-icons/react/dist/ssr/ChatCircleDots";
import { Code } from "@phosphor-icons/react/dist/ssr/Code";
import { Compass } from "@phosphor-icons/react/dist/ssr/Compass";
import { Gear } from "@phosphor-icons/react/dist/ssr/Gear";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { Scroll } from "@phosphor-icons/react/dist/ssr/Scroll";
import { UserCircle } from "@phosphor-icons/react/dist/ssr/UserCircle";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { SiteLink as Link } from "@/components/site/SiteLink";
import { type KeyboardEvent, useContext, useMemo, useRef, useState } from "react";
import {
  GUIDED_WALKTHROUGH_LABEL,
  PortfolioActions,
  type PortfolioAction,
} from "@/components/ai/PortfolioActions";
import { SiteSquircle } from "@/components/SiteSquircle";
import { componentsPath } from "@/lib/component-library";
import type { PortfolioSearchEntry } from "@/lib/content";
import { profilePath, profileTitle, releasesPath } from "@/lib/site";

type Shortcut = {
  title: string;
  tone: string;
  icon: Icon;
} & ({ href: string } | { action: PortfolioAction });

export const browseDestinations = {
  profile: { href: profilePath, title: profileTitle, icon: UserCircle, tone: "blue" },
  components: { href: componentsPath, title: "Components", icon: Code, tone: "teal" },
  settings: { href: "/browse/settings", title: "Settings", icon: Gear, tone: "neutral" },
  releases: { href: releasesPath, title: "Releases", icon: Scroll, tone: "yellow" },
};

const featuredShortcuts = [browseDestinations.profile, browseDestinations.components];

const shortcutGroups: { label: string; items: Shortcut[] }[] = [
  {
    label: "AI actions",
    items: [
      { action: "chat", title: "Ask Matt’s AI", icon: ChatCircleDots, tone: "neutral" },
      { action: "walkthrough", title: GUIDED_WALKTHROUGH_LABEL, icon: Compass, tone: "neutral" },
    ],
  },
  {
    label: "Site shortcuts",
    items: [
      browseDestinations.settings,
      browseDestinations.releases,
    ],
  },
];

function searchText(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ShortcutContents({ title, icon: Icon }: Shortcut) {
  return (
    <>
      <SiteSquircle asChild cornerRadius={8}>
        <span className="browse-shortcut-icon" aria-hidden="true">
          <Icon size={20} weight="duotone" />
        </span>
      </SiteSquircle>
      <span className="browse-shortcut-label">{title}</span>
      <CaretRight size={16} aria-hidden="true" />
    </>
  );
}

function BrowseShortcuts({ replace, cornerRadius, onAction }: {
  replace: boolean;
  cornerRadius?: number;
  onAction?: (action: PortfolioAction) => void;
}) {
  const openAction = useContext(PortfolioActions);

  return (
    <div className="browse-shortcuts">
      <ul className="browse-featured" role="list" aria-label="Featured shortcuts">
        {featuredShortcuts.map((shortcut) => (
          <SiteSquircle asChild cornerRadius={cornerRadius} key={shortcut.href}>
            <li className="browse-featured-card">
              <Link href={shortcut.href} replace={replace} data-tone={shortcut.tone} className="browse-shortcut press-shrink">
                <ShortcutContents {...shortcut} />
              </Link>
            </li>
          </SiteSquircle>
        ))}
      </ul>
      {shortcutGroups.map(({ label, items }) => (
        <SiteSquircle asChild cornerRadius={cornerRadius} key={label}>
          <ul className="browse-shortcut-group" role="list" aria-label={label}>
            {items.map((shortcut) => (
              <li key={shortcut.title} className="divider-sweep">
                {"href" in shortcut ? (
                  <Link
                    href={shortcut.href}
                    replace={replace}
                    data-tone={shortcut.tone}
                    className="browse-shortcut press-shrink"
                  >
                    <ShortcutContents {...shortcut} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-tone={shortcut.tone}
                    className="browse-shortcut press-shrink"
                    onClick={(event) => {
                      if (onAction) onAction(shortcut.action);
                      else openAction?.(shortcut.action, event.currentTarget);
                    }}
                  >
                    <ShortcutContents {...shortcut} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </SiteSquircle>
      ))}
    </div>
  );
}

export function PortfolioBrowse({ entries, cornerRadius, onDismiss, onAction }: {
  entries: PortfolioSearchEntry[];
  cornerRadius?: number;
  onDismiss?: () => void;
  onAction?: (action: PortfolioAction) => void;
}) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const firstResult = useRef<HTMLAnchorElement>(null);
  const inSheet = Boolean(onDismiss);
  const normalized = searchText(query);
  const index = useMemo(
    () => entries.map((entry) => ({
      ...entry,
      name: searchText(entry.title),
      text: searchText(`${entry.title} ${entry.kind} ${entry.keywords} ${entry.href}`),
    })),
    [entries],
  );

  const words = normalized.split(" ");
  const results = normalized
    ? index
        .filter((entry) => words.every((word) => entry.text.includes(word)))
        .sort((a, b) => Number(b.name.startsWith(normalized)) - Number(a.name.startsWith(normalized)))
    : [];

  function updateQuery(value: string) {
    setQuery(value);
    if (list.current) list.current.scrollTop = 0;
  }

  function openFirstResult(event: KeyboardEvent<HTMLInputElement>) {
    const link = firstResult.current;
    if (
      !link || event.key !== "Enter" || event.repeat || event.defaultPrevented ||
      event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !window.matchMedia("(min-width: 640px) and (pointer: fine)").matches
    ) return;

    event.preventDefault();
    link.click();
  }

  const searchField = (
    <div className={inSheet ? "browse-search" : "browse-search navigation-surface"} role="search">
      <MagnifyingGlass aria-hidden="true" size={20} />
      <input
        ref={input}
        type="search"
        aria-label="Search the portfolio"
        placeholder="Search portfolio"
        value={query}
        onChange={(event) => updateQuery(event.target.value)}
        onKeyDown={openFirstResult}
      />
      {query && (
        <button
          type="button"
          className="browse-search-clear press-shrink"
          aria-label="Clear search"
          onClick={() => {
            updateQuery("");
            input.current?.focus();
          }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <div className={onDismiss ? "browse-sheet-toolbar" : undefined}>
        {onDismiss && (
          <button
            type="button"
            className="browse-search-clear press-shrink"
            aria-label="Close Browse"
            onClick={onDismiss}
          >
            <CaretDown size={20} aria-hidden="true" />
          </button>
        )}
        {inSheet ? <SiteSquircle asChild cornerRadius={cornerRadius}>{searchField}</SiteSquircle> : searchField}
      </div>

      <p className="sr-only" role="status">
        {normalized ? `${results.length} search results` : ""}
      </p>
      <div ref={list} className={inSheet ? "browse-sheet-list" : undefined}>
        {normalized ? (
          results.length ? (
            <ul className="browse-results" aria-label="Search results">
              {results.map((entry, index) => (
                <li key={entry.href}>
                  <Link
                    ref={index === 0 ? firstResult : undefined}
                    href={entry.href}
                    replace={inSheet}
                    prefetch={false}
                    className="browse-result divider-sweep divider-sweep-on-hover press-shrink"
                  >
                    <span>{entry.title}</span>
                    <span className="browse-result-kind">{entry.kind}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="browse-empty">No matches. Try another name or topic.</p>
          )
        ) : (
          <BrowseShortcuts replace={inSheet} cornerRadius={cornerRadius} onAction={onAction} />
        )}
      </div>
    </>
  );
}
