import Image from "next/image";
import { SiteLink as Link } from "@/components/site/SiteLink";
import { ThumbnailSquircle } from "@/components/SiteSquircle";
import type { Discipline } from "@/lib/disciplines";
import { TestimonialLink } from "./TestimonialLink";
import styles from "./PreviewGallery.module.css";

export type GalleryEntry = {
  slug: string;
  caption: string;
  projectName: string;
  lead?: { slug: string; name: string };
  disciplines: Discipline[];
  image?: string;
  alt?: string;
  width?: number;
  height?: number;
  /** A case study page, or an external site (opens in a new tab). */
  href?: string;
};

export type GalleryLayout = "list" | "grid";

const thumbnailSizes = {
  wide: "(max-width: 520px) calc((100vw - 64px) / 2), (max-width: 752px) calc((100vw - 72px) / 2), (max-width: 1248px) calc((100vw - 80px) / 2), 584px",
  grid: "(max-width: 688px) calc((100vw - 64px) / 2), 312px",
  list: "(max-width: 520px) 80px, 96px",
};

function ProjectTitle({ entry }: { entry: GalleryEntry }) {
  const title = entry.projectName || entry.caption;

  if (!entry.href) return title;

  if (entry.href.startsWith("http")) {
    return (
      <a
        href={entry.href}
        className={styles.projectLink}
        data-cursor="View website"
        rel="noopener noreferrer"
        target="_blank"
      >
        {title}
      </a>
    );
  }

  return (
    <Link
      href={entry.href}
      className={styles.projectLink}
      data-cursor="View project"
      data-morph={entry.href.split("/").pop()}
    >
      {title}
    </Link>
  );
}

function Figure({ entry, sizes }: { entry: GalleryEntry; sizes: string }) {
  return (
    <figure className={styles.card} data-morph-card>
      <ThumbnailSquircle>
        {entry.image ? (
          <Image
            src={entry.image}
            alt={entry.alt ?? ""}
            width={entry.width ?? 500}
            height={entry.height ?? 300}
            sizes={sizes}
            className={styles.thumbnail}
          />
        ) : (
          <div className={styles.thumbnail} />
        )}
      </ThumbnailSquircle>
      <figcaption className={styles.caption}>
        <strong><ProjectTitle entry={entry} /></strong>
        {entry.lead && (
          <span>
            Led by <TestimonialLink {...entry.lead} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function PreviewGallery({ entries, id, layout = "wide" }: {
  entries: GalleryEntry[];
  id?: string;
  layout?: GalleryLayout | "wide";
}) {
  return (
    <ul id={id} className={`${styles.gallery} ${styles[layout]}`}>
      {entries.map((entry) => (
        <li key={entry.slug} className={layout === "list" ? "divider-sweep" : undefined}>
          <Figure entry={entry} sizes={thumbnailSizes[layout]} />
        </li>
      ))}
    </ul>
  );
}
