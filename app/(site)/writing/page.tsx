import type { Metadata } from "next";
import Image from "next/image";
import { SiteLink as Link } from "@/components/site/SiteLink";
import { ThumbnailSquircle } from "@/components/SiteSquircle";
import { getWriting } from "@/lib/content";
import styles from "./writing.module.css";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Writing by Matt Tam of Matt Matt Design, a Hong Kong–based design engineer, on interface design, motion and taste. In English and Chinese.",
  alternates: { canonical: "/writing" },
};

const publishDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

type Post = Awaited<ReturnType<typeof getWriting>>[number];
type CardVariant = "featured" | "archive";

const coverSizes: Record<CardVariant, string> = {
  featured: "(min-width: 1072px) 1024px, calc(100vw - 48px)",
  archive: "(min-width: 1072px) 326px, (min-width: 752px) calc((100vw - 96px) / 3), (min-width: 520px) calc((100vw - 72px) / 2), calc(100vw - 48px)",
};

function WritingCard({ post, variant }: { post: Post; variant: CardVariant }) {
  const featured = variant === "featured";
  const titleId = `writing-${post.slug}`;
  const lang = post.lang === "zh" ? "zh-Hant" : undefined;

  return (
    <Link
      href={`/writing/${post.slug}`}
      aria-labelledby={titleId}
      data-cursor="Read article"
      className={`${styles[variant]} group press-shrink no-underline`}
    >
      {post.cover && (
        <ThumbnailSquircle>
          <Image
            src={post.cover}
            alt=""
            width={1200}
            height={630}
            sizes={coverSizes[variant]}
            priority={featured}
            className={styles.image}
          />
        </ThumbnailSquircle>
      )}
      <div className={styles.copy}>
        {post.publishedAt && (
          <time dateTime={post.publishedAt} className="block text-muted-readable">
            {publishDate.format(new Date(post.publishedAt))}
          </time>
        )}
        <h2
          id={titleId}
          lang={lang}
          className={`text-section font-bold transition-opacity group-hover:opacity-60${featured ? " sm:text-title sm:font-normal" : ""}`}
        >
          {post.title}
        </h2>
        {post.description && (
          <p lang={lang} className="line-clamp-2 text-muted-readable">{post.description}</p>
        )}
      </div>
    </Link>
  );
}

export default async function WritingPage() {
  const [featured, ...archive] = await getWriting();

  return (
    <main className="writing-index">
      <h1 data-page-heading className="text-title">Writing</h1>
      {featured && <WritingCard post={featured} variant="featured" />}
      {archive.length > 0 && (
        <ul className={styles.grid} aria-label="More writing" role="list">
          {archive.map((post) => (
            <li key={post.slug}><WritingCard post={post} variant="archive" /></li>
          ))}
        </ul>
      )}
    </main>
  );
}
