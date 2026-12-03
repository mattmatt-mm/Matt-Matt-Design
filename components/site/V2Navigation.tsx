"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { Feather } from "@phosphor-icons/react/dist/ssr/Feather";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { Planet } from "@phosphor-icons/react/dist/ssr/Planet";
import { Sparkle } from "@phosphor-icons/react/dist/ssr/Sparkle";
import { SiteSquircle } from "@/components/SiteSquircle";
import { letsWorkPath, profilePath, profileTitle, releasesPath } from "@/lib/site";
import { originalPathname, v2Href } from "@/lib/site-version";
import { TabFace } from "./TabFace";
import styles from "./V2Navigation.module.css";

const sections = [
  { href: "/", label: "Home", icon: Planet },
  { href: "/writing", label: "Writing", icon: Feather },
  { href: "/fun", label: "Fun", icon: Sparkle },
  { href: "/browse", label: "Browse", icon: MagnifyingGlass },
];

const pageTitles: Record<string, string> = {
  ...Object.fromEntries(sections.map(({ href, label }) => [href, label])),
  [profilePath]: profileTitle,
  [releasesPath]: "Releases",
  [letsWorkPath]: "Let’s work",
  "/browse/settings": "Settings",
  "/components": "Components",
  "/components/pull-card-transition/preview": "Pull card preview",
};

export function V2Navigation({ titles }: { titles: Record<string, string> }) {
  const path = originalPathname(usePathname());
  const mainSection = sections.find(({ href }) => href === path);
  const isWalkthrough = path.startsWith("/tour/");
  const title = titles[path] ?? pageTitles[path] ?? (isWalkthrough ? "Walkthrough" : "Page not found");
  const parentPath = path === "/components"
    ? "/browse"
    : path.slice(0, path.lastIndexOf("/")) || "/";
  const backToWork = parentPath === "/work" || isWalkthrough;
  const parentTitle = backToWork ? "Work" : titles[parentPath] ?? pageTitles[parentPath] ?? "Home";
  const backHref = backToWork ? "/#work" : parentPath;

  return (
    <header className={`${styles.header} text-base`}>
      <a href="#v2-content" className={styles.skip}>Skip to content</a>
      {mainSection ? (
        <nav className={styles.tabs} aria-label="Portfolio sections">
          <h1 className="sr-only">{mainSection.label}</h1>
          {sections.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={v2Href(href)}
              aria-label={label}
              aria-current={path === href ? "page" : undefined}
              className={styles.tab}
            >
              <TabFace icon={<Icon size={16} />} label={label} />
            </Link>
          ))}
        </nav>
      ) : (
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={v2Href(backHref)} className={styles.parent}>
            <ArrowLeft size={16} aria-hidden="true" />
            {parentTitle}
          </Link>
          <span className={styles.separator} aria-hidden="true">/</span>
          <h1 className={styles.heading} aria-current="page">{title}</h1>
        </nav>
      )}
      <Link href={v2Href("/")} className={styles.signature} aria-label="Matt Matt Design home" />
      <Link
        href={v2Href(letsWorkPath)}
        aria-current={path === letsWorkPath ? "page" : undefined}
        className={styles.cta}
      >
        <SiteSquircle asChild cornerRadius={4}>
          <span className={`${styles.tabFace} ${styles.ctaFace}`}>
            <span className={styles.ctaLabel}>Let’s Work</span>
          </span>
        </SiteSquircle>
      </Link>
    </header>
  );
}
