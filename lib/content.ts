import { createReader } from "@keystatic/core/reader";
import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { imageSize } from "image-size";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import keystaticConfig from "@/keystatic.config";
import type { Row } from "@/components/RowList";
import type { GalleryEntry } from "@/components/home/PreviewGallery";
import type { Discipline } from "@/lib/disciplines";
import type { FunCategory } from "@/lib/fun-categories";
import { componentCatalog, componentsPath } from "@/lib/component-library";
import { letsWorkDefaults, type LetsWorkSettings } from "@/lib/lets-work";
import { letsWorkPath, profilePath, profileTitle, releasesPath } from "@/lib/site";

const reader = createReader(process.cwd(), keystaticConfig);

/** Drafts stay visible on preview deploys and locally, hidden in production. */
const hideDrafts = process.env.VERCEL_ENV === "production";

const badgeArtwork = ["inside-lvmh", "wall-of-portfolios"] as const;

export type BadgeSticker = {
  artwork: (typeof badgeArtwork)[number];
  name: string;
  year: number | null;
  description: string;
  kind: Recognition["kind"];
};

export type Recognition = {
  name: string;
  description: string;
  kind: "feature" | "award" | "certificate";
  issuer: string;
  issuerUrl: string | null;
  year: number | null;
  sticker: BadgeSticker["artwork"] | "none";
};

export function recognitionLabel({ name, year }: Pick<Recognition, "name" | "year">) {
  return year === null ? name : `${name} (${year})`;
}

export function getBadgeStickers(recognitions: Recognition[]): BadgeSticker[] {
  return badgeArtwork.flatMap((artwork) => {
    const entry = recognitions.find(({ sticker }) => sticker === artwork);
    if (!entry) return [];
    const { name, year, description, kind } = entry;
    return [{ artwork, name, year, description, kind }];
  });
}

export type Settings = {
  name: string;
  role: string;
  intro: string[];
  socials: { label: string; url: string }[];
  email: string;
  recognitions: Recognition[];
  letsWork: LetsWorkSettings;
};

export type AIFactPolicy = "answer" | "contact_only" | "never_answer";

export type AIFact = {
  id: string;
  topic: string;
  aliases: string[];
  policy: AIFactPolicy;
  answer: string;
  source: string;
  lastReviewed: string;
};

export type AIKnowledge = {
  reviewedAt: string;
  voiceRules: string[];
  unknownFallback: string;
  facts: AIFact[];
};

export async function getSettings(): Promise<Settings> {
  const s = await reader.singletons.settings.read();
  const offers = s?.letsWork;
  const bookingUrl = offers?.bookingUrl;
  return {
    name: s?.name ?? "",
    role: s?.role ?? "",
    intro: [...(s?.intro ?? [])],
    socials: (s?.socials ?? []).map((x) => ({
      label: x.label ?? "",
      url: x.url ?? "",
    })),
    email: s?.email ?? "",
    recognitions: (s?.recognitions ?? []).map(({ name, description, kind, issuer, issuerUrl, year, sticker }) => ({
      name,
      description: description.trim(),
      kind,
      issuer,
      issuerUrl: issuerUrl && /^https?:\/\//i.test(issuerUrl) ? issuerUrl : null,
      year,
      sticker,
    })),
    letsWork: {
      bookingUrl: bookingUrl && /^https?:\/\//i.test(bookingUrl) ? bookingUrl : null,
      introMeetingDescription:
        offers?.introMeetingDescription.trim() || letsWorkDefaults.introMeetingDescription,
      consultingDescription:
        offers?.consultingDescription.trim() || letsWorkDefaults.consultingDescription,
      consultingPrice: offers?.consultingPrice.trim() || letsWorkDefaults.consultingPrice,
      websiteDescription: offers?.websiteDescription.trim() || letsWorkDefaults.websiteDescription,
      websitePrice: offers?.websitePrice.trim() || letsWorkDefaults.websitePrice,
      subscriptionDescription:
        offers?.subscriptionDescription.trim() || letsWorkDefaults.subscriptionDescription,
      subscriptionPrice: offers?.subscriptionPrice.trim() || letsWorkDefaults.subscriptionPrice,
    },
  };
}

/**
 * Only explicitly approved AI fields and already-public experience summaries
 * cross this boundary. Article bodies, drafts, image metadata, and repository
 * files are deliberately excluded.
 */
export async function getAIKnowledge(): Promise<AIKnowledge> {
  const [knowledge, experience] = await Promise.all([
    reader.singletons.aiKnowledge.read(),
    reader.collections.experience.all(),
  ]);

  const configured: AIFact[] = (knowledge?.facts ?? []).map((fact) => ({
    id: fact.id ?? "",
    topic: fact.topic ?? "",
    aliases: [...(fact.aliases ?? [])].filter(Boolean),
    policy: fact.policy ?? "answer",
    answer: fact.answer ?? "",
    source: fact.source ?? "",
    lastReviewed: fact.lastReviewed ?? "",
  }));

  const publicExperience: AIFact[] = experience
    .filter((entry) => Boolean(entry.entry.summary))
    .map((entry) => ({
      id: `experience-${entry.slug}`,
      topic: entry.entry.title,
      aliases: [entry.entry.title, entry.slug.replaceAll("-", " ")],
      policy: "answer",
      answer: entry.entry.summary ?? "",
      source: entry.entry.hasPage && !entry.entry.externalUrl
        ? `/work/${entry.slug}`
        : (entry.entry.externalUrl ?? ""),
      lastReviewed: knowledge?.reviewedAt ?? "",
    }));

  return {
    reviewedAt: knowledge?.reviewedAt ?? "",
    voiceRules: [...(knowledge?.voiceRules ?? [])].filter(Boolean),
    unknownFallback:
      knowledge?.unknownFallback ??
      "Matt has not made that information available here. The visitor can leave an email for Matt to follow up.",
    facts: [...configured, ...publicExperience],
  };
}

export async function getExperience(): Promise<Row[]> {
  const all = await reader.collections.experience.all();
  const sorted = all
    .filter(({ entry }) => entry.showOnProfile !== false)
    .sort((a, b) => (b.entry.order ?? 0) - (a.entry.order ?? 0));

  return sorted.map((e) => ({
    slug: e.slug,
    group: e.entry.label ?? "",
    title: e.entry.profileTitle?.trim() || e.entry.title,
    href: e.entry.externalUrl
      ? e.entry.externalUrl
      : e.entry.hasPage
        ? `/work/${e.slug}`
        : undefined,
  }));
}

export async function getWriting() {
  const posts = (await listWritingSlugs()).sort((a, b) =>
    (b.entry.publishedAt ?? "").localeCompare(a.entry.publishedAt ?? ""),
  );

  return Promise.all(
    posts.map(async ({ slug, entry }) => ({
      slug,
      title: entry.title,
      lang: entry.lang,
      publishedAt: entry.publishedAt,
      cover: entry.cover,
      description: entry.summary?.trim() || firstSentences(await readWritingBody(entry)),
    })),
  );
}

/** Intrinsic size, read at build time so next/image never guesses. */
function measure(publicPath: string): { width: number; height: number } {
  try {
    const file = path.join(process.cwd(), "public", publicPath);
    const { width, height } = imageSize(readFileSync(file));
    if (width && height) return { width, height };
  } catch {
    // fall through to the mockup's 5:3 placeholder ratio
  }
  return { width: 500, height: 300 };
}

export async function getGallery(order: "date" | "home" = "date"): Promise<GalleryEntry[]> {
  const [all, experience, comments] = await Promise.all([
    reader.collections.gallery.all(),
    reader.collections.experience.all(),
    getComments(),
  ]);

  const projectBySlug = new Map(experience.map((e) => [e.slug, e.entry]));
  const leadsBySlug = new Map(comments.map(({ slug, name }) => [slug, { slug, name }]));

  const sorted = [...all].sort((a, b) => {
    if (order === "home") {
      const aRank = a.entry.homeOrder ?? Number.MAX_SAFE_INTEGER;
      const bRank = b.entry.homeOrder ?? Number.MAX_SAFE_INTEGER;
      if (aRank !== bRank) return aRank - bRank;
    }
    return (b.entry.date ?? "").localeCompare(a.entry.date ?? "");
  });

  return sorted.map(({ slug, entry }) => {
    const project = entry.project ? projectBySlug.get(entry.project) : undefined;
    const disciplines = entry.disciplines.length
      ? entry.disciplines
      : (project?.disciplines ?? []);
    return {
      slug,
      caption: entry.caption,
      projectName: entry.projectName ?? "",
      lead: entry.leadTestimonial ? leadsBySlug.get(entry.leadTestimonial) : undefined,
      disciplines: [...disciplines],
      image: entry.image ?? undefined,
      alt: entry.alt ?? "",
      href:
        entry.externalUrl ||
        (project?.hasPage && !project.externalUrl ? `/work/${entry.project}` : undefined),
      ...(entry.image ? measure(entry.image) : {}),
    };
  });
}

export async function getExperienceEntry(slug: string) {
  const entry = await reader.collections.experience.read(slug);
  if (!entry) return null;
  // Keystatic bundles its own copy of Markdoc, so the node it hands back is
  // structurally identical but nominally a different type. One cast, here.
  const body = (await entry.body()).node as unknown as MarkdocNode;
  return { ...entry, slug, body };
}

type WritingEntry = Awaited<ReturnType<typeof listWritingSlugs>>[number]["entry"];

async function readWritingBody(entry: WritingEntry) {
  // Keystatic bundles its own copy of Markdoc, so the node it hands back is
  // structurally identical but nominally a different type.
  return (await entry.body()).node as unknown as MarkdocNode;
}

export async function getWritingEntry(slug: string) {
  const entry = await reader.collections.writing.read(slug);
  if (!entry) return null;
  if (hideDrafts && entry.draft) return null;
  const body = await readWritingBody(entry);
  const description = entry.summary?.trim() || firstSentences(body);
  return { ...entry, slug, body, description };
}

/**
 * Google shows about 160 characters of a description and trims the rest
 * itself; a little longer lets a short opening question keep the sentence
 * that answers it.
 */
const DESCRIPTION_LENGTH = 200;

/**
 * A post without a summary is described by its opening paragraph, cut at the
 * last sentence end that fits, so Google never shows a sentence broken off
 * mid-word. Handles Chinese full stops as well as English ones.
 */
function firstSentences(body: MarkdocNode): string {
  const paragraph = [...body.walk()].find((n) => n.type === "paragraph");
  if (!paragraph) return "";
  const text = [...paragraph.walk()]
    .filter((n) => n.type === "text")
    .map((n) => String(n.attributes.content ?? ""))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= DESCRIPTION_LENGTH) return text;

  const head = text.slice(0, DESCRIPTION_LENGTH);
  const end = Math.max(
    ...[". ", "? ", "! ", "。", "？", "！"].map((mark) => {
      const i = head.lastIndexOf(mark);
      return i === -1 ? -1 : i + mark.trimEnd().length;
    }),
  );
  return end > 0 ? head.slice(0, end) : `${head.slice(0, head.lastIndexOf(" "))}…`;
}

/**
 * When a content file last changed, from git, for the sitemap. Vercel clones
 * only the most recent commits, and in such a shallow clone every file older
 * than the cut appears to change in the oldest commit it has; that date would
 * be wrong, so it is left out rather than guessed.
 */
export function lastChanged(file: string): string | undefined {
  try {
    const [hash, date] = execFileSync(
      "git",
      ["log", "-1", "--format=%H %cI", "--", file],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    )
      .trim()
      .split(" ");
    if (!hash || !date) return undefined;
    const shallow = execFileSync(
      "git",
      ["rev-parse", "--git-path", "shallow"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    let cut = "";
    try {
      cut = readFileSync(shallow, "utf8");
    } catch {
      // not a shallow clone — every date is real
    }
    return cut.includes(hash) ? undefined : date;
  } catch {
    return undefined;
  }
}

/**
 * Every case study with a page, in list order, starting at `slug` and wrapping
 * round — the tour a detail page scrolls through. Each appears once.
 */
export async function getCaseStudyTour(slug: string) {
  const pages = (await listExperienceSlugs()).sort(
    (a, b) => (b.entry.order ?? 0) - (a.entry.order ?? 0),
  );
  const start = pages.findIndex((e) => e.slug === slug);
  if (start === -1) return [];

  const ordered = [...pages.slice(start), ...pages.slice(0, start)];
  return Promise.all(ordered.map(toStudy));
}

/**
 * The case studies tagged with any of `picks`, in list order — the guided
 * walkthrough a recruiter asked for. See doc/hr-mode-plan.md.
 */
export async function getDisciplineTour(picks: Discipline[]) {
  const pages = (await listExperienceSlugs())
    .filter((e) => e.entry.disciplines.some((d) => picks.includes(d)))
    .sort((a, b) => (b.entry.order ?? 0) - (a.entry.order ?? 0));
  return Promise.all(pages.map(toStudy));
}

type ExperiencePage = Awaited<ReturnType<typeof listExperienceSlugs>>[number];

async function toStudy(e: ExperiencePage) {
  return {
    slug: e.slug,
    title: e.entry.title,
    start: e.entry.start,
    end: e.entry.end,
    role: e.entry.role,
    team: e.entry.team,
    // Keystatic bundles its own copy of Markdoc — same cast as above.
    body: (await e.entry.body()).node as unknown as MarkdocNode,
  };
}

export type CaseStudy = Awaited<ReturnType<typeof toStudy>>;

export async function listExperienceSlugs() {
  const all = await reader.collections.experience.all();
  return all.filter((e) => e.entry.hasPage && !e.entry.externalUrl);
}

/**
 * Every visible post, newest first as on the Writing list, starting at `slug`
 * and wrapping round — the tour a post page scrolls through.
 */
export async function getWritingTour(slug: string) {
  const posts = (await listWritingSlugs()).sort((a, b) =>
    (b.entry.publishedAt ?? "").localeCompare(a.entry.publishedAt ?? ""),
  );
  const start = posts.findIndex((e) => e.slug === slug);
  if (start === -1) return [];

  const ordered = [...posts.slice(start), ...posts.slice(0, start)];
  return Promise.all(
    ordered.map(async (e) => ({
      slug: e.slug,
      title: e.entry.title,
      lang: e.entry.lang,
      coverImage: e.entry.cover ? { src: e.entry.cover, ...measure(e.entry.cover) } : null,
      body: await readWritingBody(e.entry),
    })),
  );
}

export async function listWritingSlugs() {
  const all = await reader.collections.writing.all();
  return all.filter((e) => !(hideDrafts && e.entry.draft));
}

export type PortfolioSearchEntry = {
  href: string;
  title: string;
  kind: "Case study" | "Writing" | "Fun" | "Component" | "Site";
  keywords: string;
};

const siteSearchPages: PortfolioSearchEntry[] = [
  { href: "/", title: "Home", kind: "Site", keywords: "homepage portfolio selected work gallery projects" },
  { href: "/writing", title: "Writing", kind: "Site", keywords: "writings blog posts articles essays" },
  { href: "/fun", title: "Fun", kind: "Site", keywords: "experiments side projects gallery motion illustration branding" },
  { href: profilePath, title: profileTitle, kind: "Site", keywords: "profile experience bio testimonials" },
  { href: componentsPath, title: "Components", kind: "Site", keywords: "component library demos code" },
  { href: letsWorkPath, title: "Let’s work", kind: "Site", keywords: "contact services rates book a meeting" },
  { href: "/browse/settings", title: "Settings", kind: "Site", keywords: "preferences appearance theme typeface text color slate" },
  { href: releasesPath, title: "Releases", kind: "Site", keywords: "changelog version history build notes GitHub pull requests" },
];

/** Search the public card descriptions without reading bodies or rendering media. */
export async function getPortfolioSearchEntries(): Promise<PortfolioSearchEntry[]> {
  const [work, writing, fun] = await Promise.all([
    listExperienceSlugs(),
    listWritingSlugs(),
    reader.collections.fun.all(),
  ]);

  return [
    ...siteSearchPages,
    ...work.map(({ slug, entry }) => ({
      href: `/work/${slug}`,
      title: entry.title,
      kind: "Case study" as const,
      keywords: [entry.role, entry.summary, ...entry.disciplines].filter(Boolean).join(" "),
    })),
    ...writing.map(({ slug, entry }) => ({
      href: `/writing/${slug}`,
      title: entry.title,
      kind: "Writing" as const,
      keywords: entry.summary ?? "",
    })),
    ...fun.map(({ slug, entry }) => ({
      href: `/fun/${slug}`,
      title: entry.title,
      kind: "Fun" as const,
      keywords: [entry.subtitle, ...entry.categories, entry.tools].filter(Boolean).join(" "),
    })),
    ...componentCatalog.map(({ slug, title, description, group }) => ({
      href: `${componentsPath}/${slug}`,
      title,
      kind: "Component" as const,
      keywords: `${description} ${group}`,
    })),
  ];
}

/**
 * What the walkthrough splash needs to list a recruiter's selection before
 * the page arrives: every case study with a page, in list order.
 */
export async function getTourCatalog() {
  const pages = (await listExperienceSlugs()).sort(
    (a, b) => (b.entry.order ?? 0) - (a.entry.order ?? 0),
  );
  return pages.map((e) => ({
    slug: e.slug,
    title: e.entry.title,
    disciplines: [...e.entry.disciplines],
  }));
}

export type TourCatalog = Awaited<ReturnType<typeof getTourCatalog>>;

export type Comment = {
  slug: string;
  name: string;
  role: string;
  comment: string;
  /** Out of five, in half stars. Absent prints no stars. */
  rating?: number;
  logo?: string;
  initials: string;
};

/** The floating comments under the badge on /browse/profile. */
export async function getComments(): Promise<Comment[]> {
  const all = await reader.collections.comments.all();
  return [...all]
    .sort((a, b) => (a.entry.order ?? 0) - (b.entry.order ?? 0))
    .map((e) => ({
      slug: e.slug,
      name: e.entry.name,
      role: e.entry.role,
      comment: e.entry.comment,
      rating: e.entry.rating ? Number(e.entry.rating) : undefined,
      logo: e.entry.logo ?? undefined,
      initials: e.entry.initials || e.entry.name.slice(0, 2),
    }));
}

export type FunMedia = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type FunPiece = {
  slug: string;
  title: string;
  subtitle: string;
  categories: readonly FunCategory[];
  /** YYYY-MM-DD. */
  date: string;
  /** The picture, or the video's still. Absent shows the grey placeholder. */
  image?: FunMedia;
  video?: string;
  videoHasSound: boolean;
  more: FunMedia[];
  tools: string;
  /** Hex colours, typed in Keystatic or picked from the image. */
  palette: string[];
  /** A case study page, or an external site. */
  href?: string;
};

const PALETTE_SIZE = 4;

type Rgb = [number, number, number];

function distance(a: Rgb, b: Rgb) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** How far a colour sits from the straight mix of two others. */
function toSegment(c: Rgb, a: Rgb, b: Rgb) {
  const ab = b.map((v, i) => v - a[i]);
  const len = ab.reduce((s, v) => s + v * v, 0);
  const t = len
    ? Math.max(0, Math.min(1, ab.reduce((s, v, i) => s + v * (c[i] - a[i]), 0) / len))
    : 0;
  return distance(c, a.map((v, i) => v + t * ab[i]) as Rgb);
}

/**
 * The colours a picture is made of, most of it first: pixels are binned on a
 * coarse cube, and a bin only counts if it is far enough from every colour
 * already picked, so four shades of one orange read as one dot. Transparent
 * areas are left out rather than counted as white.
 */
async function pickPalette(publicPath: string): Promise<string[]> {
  try {
    const file = path.join(process.cwd(), "public", publicPath);
    const { data, info } = await sharp(file)
      .ensureAlpha()
      .resize(64, 64, { fit: "inside" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
    let total = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      if (data[i + 3] < 128) continue;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      bin.n += 1;
      bin.r += r;
      bin.g += g;
      bin.b += b;
      bins.set(key, bin);
      total += 1;
    }

    const picked: Rgb[] = [];
    for (const bin of [...bins.values()].sort((a, b) => b.n - a.n)) {
      if (picked.length === PALETTE_SIZE || bin.n < total * 0.002) break;
      const c: Rgb = [bin.r / bin.n, bin.g / bin.n, bin.b / bin.n];
      const distinct = picked.every((p) => distance(p, c) > 56);
      // The soft edge between two colours already picked is a blend of
      // them, not a colour of its own.
      const blend = picked.some((a, i) =>
        picked.slice(i + 1).some((b) => toSegment(c, a, b) < 32),
      );
      if (distinct && !blend) picked.push(c);
    }
    return picked.map(
      (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase(),
    );
  } catch {
    return [];
  }
}

function funMedia(src: string | null | undefined, alt: string): FunMedia | undefined {
  return src ? { src, alt, ...measure(src) } : undefined;
}

/** Book pages are only needed on the piece's own page. */
export async function getFunBookPages(slug: string): Promise<FunMedia[]> {
  const piece = await reader.collections.fun.read(slug);
  return piece?.bookPages.flatMap((page) => funMedia(page.image, page.alt) ?? []) ?? [];
}

/** The Fun tab, newest first with optional fixed wall positions. */
export async function getFun(): Promise<FunPiece[]> {
  const [all, experience] = await Promise.all([
    reader.collections.fun.all(),
    reader.collections.experience.all(),
  ]);

  const pageFor = new Map(
    experience
      .filter((e) => e.entry.hasPage && !e.entry.externalUrl)
      .map((e) => [e.slug, `/work/${e.slug}`]),
  );

  const byDate = [...all].sort((a, b) =>
    (b.entry.date ?? "").localeCompare(a.entry.date ?? ""),
  );
  const sorted = byDate.filter(({ entry }) => entry.wallPosition == null);
  const positioned = byDate.flatMap((piece) =>
    piece.entry.wallPosition == null ? [] : [{ piece, position: piece.entry.wallPosition }],
  );
  positioned.sort((a, b) => a.position - b.position).forEach(({ piece, position }) => {
    sorted.splice(position - 1, 0, piece);
  });

  return Promise.all(
    sorted.map(async ({ slug, entry }) => {
      const typed = entry.palette
        .split(/[\s,]+/)
        .filter((c) => /^#[0-9a-f]{6}$/i.test(c))
        .slice(0, PALETTE_SIZE)
        .map((c) => c.toUpperCase());
      return {
        slug,
        title: entry.title,
        subtitle: entry.subtitle,
        categories: entry.categories,
        date: entry.date ?? "",
        image: funMedia(entry.image, entry.alt),
        video: entry.video ?? undefined,
        videoHasSound: entry.videoHasSound,
        more: entry.more.flatMap((m) => funMedia(m.image, m.alt) ?? []),
        tools: entry.tools,
        palette: typed.length
          ? typed
          : entry.image
            ? await pickPalette(entry.image)
            : [],
        href:
          entry.externalUrl ||
          (entry.project ? pageFor.get(entry.project) : undefined),
      };
    }),
  );
}
