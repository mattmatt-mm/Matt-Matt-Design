# mattmattdesign.com — Agent Guide

Personal site for Matt (Design Engineer). Source design: `raw/Experience.svg`, `raw/Gallery.svg`, `raw/Writing.svg`, `raw/Signature.svg`.
Render them to inspect: `qlmanage -t -s 1400 -o <outdir> raw/Gallery.svg`

Full build plan: `~/.claude/plans/wild-riding-tome.md`

Matt is a designer, not an engineer. He edits content through a UI, never a terminal.

## Feature plans

Store every new feature plan as Markdown in `doc/`. Do not add new feature plans
to the repository root or to a user-level plans directory. Existing historical
plans outside `doc/` remain reference material only.

Read `doc/taste.md` before proposing, designing, or implementing interface work.
It records Matt's durable UI taste decisions. A newer explicit instruction from
Matt overrides that file and should be folded back into it.

Read `doc/editorial-ink-illustrations.md` before generating editorial pen-and-ink
artwork, Writing covers, or character spots. Read `doc/engraving-graphics.md`
before importing engraved illustrations (hatched line art like the JW Anderson
references).
For generated sprite animations, read `doc/illustration-animation-workflow.md`:
it covers prompts, frame assembly, reduced motion, and the 404 tree example.

Every non-circular rounded UI element uses the shared `SiteSquircle` component
from `components/SiteSquircle.tsx` (16px radius input and 0.6 smoothing by
default). CSS `border-radius` is fallback geometry only. Preserve true circles,
capsules, the organic cloud silhouette, structural hairlines, and focus
outlines. A capsule, a circle, or any surface carrying an inset shadow owns its
geometry as `border-radius` alone — there is no corner left to smooth, and a
clip path would disagree with the radius the inset shadow is drawn against.

---

## Stack

Next.js 15 (App Router, TS) · Tailwind v4 (`@theme`) · Keystatic (git storage) · `next/image` · Vercel · pnpm.

Not using: databases, i18n routing, state libraries, animation libraries — the
exceptions are `gradient-shimmer`, a zero-dependency component used for the link
and AI Thinking sweeps (see Interaction), and `lottie-web` (light SVG build), loaded on demand
only by `components/LottieSequence.tsx` to play Matt's Lottie exports, and
`posthog-js`, loaded on demand only by `lib/analytics.ts` after a visitor opts in
through the guided tour (HR mode).

---

## Design system

**Tokens live in `app/globals.css`. No hardcoded hex or px in components.**

### Color
| Token | Light (Default) | Dark (Default) | Use |
|---|---|---|---|
| `--color-bg` | `#FAFCFD` | `#12110F` | Page background |
| `--color-fg` | `#374A5F` | `#F3F1EC` | Primary text and active tab |
| `--color-muted` | `#607083` | `#96938B` | Secondary text |
| `--color-ink` | `#000000` | `#F3F1EC` | Brand marks |
| `--color-line` | `#D9D9D9` | `#383631` | Hairlines, dividers, image placeholder |
| `--color-surface` | `#FFFFFF` | `#1C1B18` | Navigation, trigger, and composer surfaces |
| `--color-ai-action` | `#374A5F` | `#F3F1EC` | Filled action buttons |

Dark is the default theme. Browse → Settings offers Auto, Light, and Dark and
saves the choice in the browser. Auto follows the operating system. Text color
is saved separately. Default follows the theme’s text palette. Soft slate and
Classic apply their text colors in either theme. Classic in Light also uses
`#FDFDFC` for the page background and black for filled buttons. AI answers
and the tour checklist keep their elevated white surface in Light and warm
off-white (`#F3F1EC`) in Dark. The squircle surfaces carry their drop
shadow on an `AiLift` wrapper, because a squircle's own clip trims a filter.
The page beneath the dock and AI is progressively blurred (`.site-content-blur`).
The blur grows stronger and reaches higher when the AI opens.

### Type
- **Allo** is the primary interface face. Helvetica Neue is available in Settings and heads the fallback stack. The full stack lives in `--font-sans` in `app/globals.css`.
- **16px / 21px** for body text and labels, including case study eyebrows.
- **18px / 24px, bold** for case study and Writing section headings, Writing list titles, and Fun detail titles. **32px / 42px** for Writing article titles and other page titles.
- Pixel fonts must render at multiples of their design size. Never 15px, 17px, rem fractions, or `clamp()` on text.
- Use **color and position** for hierarchy within each type size.
- Chinese body copy gets `28px` leading (`.prose-zh`, `.leading-cjk`) — 1.6 would land on 25.6px and break the grid.

### Spacing
Scale: `4 8 12 16 24 32 48 60 64 96 128`. Nothing off-scale — the two documented exceptions are the 21/42px line boxes and the signature's 5px optical offset.

### Layout — all values measured from `raw/*.svg`, not guessed
- Home, the Writing index, Fun, and Components share a centered **1024px** measure. Browse and the body of Writing posts and case studies use **800px**. The Home intro uses **500px** with balanced line breaks and aligns with the gallery’s left edge. Keep at least 24px side gutters.
- Page padding: top `60`, bottom `128`.
- Home shows the name, role, and intro, followed by the overview and the two actions. Guided walkthrough opens the AI walkthrough, including its checklist, confirmation, and Distortion Waves transition onto the first matching case study. Let’s work opens `/lets-work`, with rates and contact links for meetings, website sprints, and monthly design work.
- Writing leads with the newest post’s cover at up to 1024px, aligned with the page heading and the grid of other posts. The featured title and summary keep their narrower measure below the cover.
- Tab bar: `12` top padding, label, `12` bottom padding, `1px` `--color-line` rule. Each tab has `4px` horizontal padding and tabs are `8px` apart; the active tab's `2px` fg marker spans the **padded** box and overlaps the hairline.
- List row: `12` top padding, `21` line, `12` bottom padding, `1px` divider = **46px pitch**. Label column **100px**.
- The divider is **inset to the title column** between rows of the same group and runs **full width** before a row that starts a new group. No divider after the last row.
- A label prints only on the **first row of its group**. It is absolutely positioned, so a label that wraps to two lines overhangs the rule instead of growing the row.
- **The two-column row never stacks.** Category left, title right, at every width including mobile — the 100px label column and the inset rule are fixed, and only the title column narrows. Do not add a breakpoint that collapses it.
- The original homepage gallery opens in Grid. Its List and Grid switcher sits above the first project. Both home galleries use two columns of 3:2 thumbnails in Grid. List uses one row per project with a small thumbnail and a divider between rows.
- **Opening media leaves the article column.** A Writing cover or an image, video, or Lottie sequence before a case study's first `##` heading can reach 1024px, centered on the 800px reading measure with 24px minimum side gutters. Media inside a section follows the reading width. Use symmetric negative margins to center opening media. To make a case-study image the thumbnail, move it above the first heading.
- **Profile comments** are the second thing that leaves the column: below the Experience badge (no heading), a full-bleed view pins to the screen while the cards travel through it. Without JavaScript or under reduced motion they stack in the column (`components/Comments.tsx`, `doc/profile-comments-plan.md`).
- **Fun** uses the same wide layout as Components (`--wide-page-width`), with the title, filters, and masonry aligned at the left edge. The wall has 3 columns with 24px gaps from 688px and 2 with 16px below. Tiles are dealt left to right into the shortest column, both layouts are rendered and one is `display: none`, so first paint needs no measuring (`components/fun/FunWall.tsx`, `doc/fun-tab-plan.md`).
- Signature: `101×32`, `mt-[5px]` — optical alignment to the name's x-height, exempt from the grid.

Verify changes against the export by measuring the live DOM (`getBoundingClientRect`) rather than eyeballing screenshots; `raw/*.svg` glyph positions are exact.

### Interaction
- Links underlined, `text-underline-offset: 2px`, `text-decoration-color: --color-line`, hover → fg. `120ms ease-out`, color only.
- Row hover: title `opacity: .6`. No fills, shadows, or scale.
- The dock links to **Home** `/` (the Gallery), **Writing** `/writing`, and **Fun** `/fun`. The magnifying glass morphs the dock into the **Browse** sheet. It keeps the current URL and scroll position, and browser Back dismisses it. Direct `/browse` links still open the Browse page. **About Matt** `/browse/profile` and **Components** `/components` sit side by side below search, with AI actions, Settings, and Releases below.
- The dock is icon-only. Tabs are `60×40` on desktop inside `4px` padding. On phones the columns narrow to fit, and the tabs are `44px` tall. The circular AI trigger sits beside the capsule with an `8px` gap. The dock and AI overlay share the `--dock-*` tokens.
- Components, About Matt, Settings, and Releases use their shortcut icon and a small up/down chevron in the active Browse slot. The control still opens the Browse sheet. Home, Writing, and Fun use the magnifying glass.
- On detail pages, the dock contracts to a capsule with Back and Home. Back uses the return target recorded on the browser history entry and falls back to the section landing page. On a walkthrough, a single X exits to Home. The width morphs over `300ms`.
- The active tab is one pill that slides between columns in `250ms`, moved by `translateX` in multiples of its own width. The column index is resolved during render, so the server ships it in position — no measurement, no first-paint snap.
- Home, Writing, and Fun share a `240ms` page entrance. Content moves in `8px` from the side of the dock you navigated toward and resolves from `2px` blur. Browse opens in `300ms` on the case-study splash curve and shares the AI’s bottom gradient blur. It closes with a `240ms` blur and fade as the dock returns. Reduced motion skips these transitions.
- Dock tabs use the shared `press-shrink` interaction and play `public/sounds/tap.wav` at volume `0.5`. Each icon has an `sr-only` label.
- The intro links (LinkedIn, Github, email) and AI Thinking text share the same
  sunset gradient sweep from `components/effects/SunsetShimmer.tsx`. The intro
  links run one sweep on a visitor's **first** landing — the
  `mmd:intro-shimmer-seen` localStorage key silences it forever after; clear that
  key to see it again — and loops while the pointer rests on a link. Hovering out
  waits for the sweep in progress to finish rather than cutting a gradient off
  mid-word. Skipped entirely under `prefers-reduced-motion`. The shimmer span is
  forced back to `display: inline` so the link's underline is not lost.
  The large Let’s Work link uses the same hover sweep.
- Focus: `outline: 1px solid var(--color-fg); outline-offset: 2px`. Never removed.
- Over marked targets the system pointer stays visible and a floating squircle label inverts what is beneath it via a difference blend. Case studies show "View project", article links show "Read article", and marked external links show "View website". Mouse hover only (`components/effects/ViewCursor.tsx`, labels set by `data-cursor`).
- Every case-study and post image zooms on click, Enter or Space (`components/effects/ImageZoom.tsx`): the image travels from its place to the centre of the window over `--ai-open-dur` on `--ai-ease`, as large as the window allows inside the 24px gutter and never past its own pixels, while the page dims behind it. Click anywhere or Escape travels it back. The cursor reads "Zoom" over an image and "Close" over the open view. Reduced motion: no travel.
- Detail pages carry a section rail 24px from the left edge. Thin lines mark the current entry’s `##` headings at an 8px pitch. They follow the pointer immediately from the right, top, or bottom edge. The headings open in the leftmost 32px and middle half of the rail. Keyboard focus reveals them directly. The site adapter follows the detail chain and fades the rail as breakout imagery passes beneath it. The reusable React component lives in `packages/section-rail/` and powers the Components demo.
- Case studies can play Lottie exports in order and loop them with the Lottie sequence block (`{% lottie %}{% clip src /%}…{% /lottie %}`; files in `public/lottie/`). It loads when near the screen, pauses off screen, and under reduced motion holds the last clip's final frame. Re-encode embedded PNGs to WebP before adding a file (Kedonia's went from 3.9MB to 670KB).
- Case studies and posts can set out figures with the Stats block (`{% stats %}{% stat value label /%}{% /stats %}`): figure in fg, label muted, 16/21 only.
- Opening a case study or Writing post dims the outgoing page over 250ms and covers it with an upward 710ms wipe on `cubic-bezier(.81, 0, .26, 1)`. On arrival, the loading layer fades out over 240ms while the title and visible content fade in from 4px blur over 520ms, staggered in reading order. A loading cue fades in during a longer route load. `Escape` skips the motion, and reduced motion uses normal link navigation. The shared transition lives in `components/effects/DetailTransition.tsx`.
- A Fun tile morphs into its piece’s picture or looping video over `--ai-open-dur` (`data-morph="fun:<slug>"`, landing on `[data-fun-hero]`), using the View Transitions API in `components/effects/ThumbnailMorph.tsx`.
- A Fun piece's page (`/fun/<slug>`, `components/fun/FunPiece.tsx`) is a file inspector: up to four colour dots on the left (picked from the image at build time with sharp, or typed in Keystatic), the work centred as large as the window allows, and title, subtitle, Resolution, Date and Tools on the right, label in fg and value muted. From 1104px the side columns are sticky while a set's further images scroll past; below it everything stacks. Tiles: caption dims on hover, cursor reads "View", press-shrink. A piece with more images is a stack — its next two pictures peek 8px and 16px above the cover and fan out ±16px / ±5° on hover or focus (`.fun-stack` in `app/globals.css`); a stacked tile drops its cover by that 16px so the peek never eats the gap above. On the piece's page both side columns are 192px, so the work sits on the window's centre line.
- **HR mode** (`doc/hr-mode-plan.md`): about a second after a first visit, the AI opens on its own, asks for cookies (Decline / Accept, asked until answered), then offers a guided walkthrough — No thanks / Walk me through, then a Branding · UI/UX · Frontend development checklist (also available from the Guided walkthrough shortcuts on Home and Browse), then "Start walkthrough" to `/tour/<focus>`, the case-study chain filtered to the chosen disciplines. On a walkthrough the dock is contracted as on a detail page, with an X that exits to Home; the cloud says "Please enjoy." then "You can change what's shown by pressing me." in a bubble, and pressing it reopens the checklist over any existing conversation. Offered at most once every 24 hours per browser, counted from when it appears (`mmd:tour-offered` holds the time); `?tour` on any URL offers it again. The checklist is one squircle panel on the email form's surface (`components/ai/AiTour.tsx`).
- Engagement tracking is PostHog, consent-gated: nothing loads until **Accept** on the AI's cookie question (remembered as `mmd:tracking` = `granted`/`denied`), then pageviews, autocaptured clicks, heatmaps, masked session replays and named events (`tour_*`, `walkthrough_message_shown`, `case_study_viewed`, `ai_question_asked` with the question text, `contact_sent`; full list in the plan). `?ref=<name>` tags a visitor. Routed through `/ingest` (`next.config.ts`). Needs `NEXT_PUBLIC_POSTHOG_KEY`; without it every call is a no-op.
- Start walkthrough uses the official `distortion-waves` package to carry the current view into the splash (`components/ai/WalkthroughSplash.tsx`). The selected titles rise in, then the sheet wipes upward while the eyebrow and first title glide onto the walkthrough page. Tap or Esc skips. Reduced motion opens the page directly.
- Profile comment cards run along one straight diagonal, bottom left to top right, after a Wispr Flow recording Matt shared on 2026-10-21. The motion is linear: card position follows the scroll one to one with no easing, while the section stays pinned for the track's length (28° at every width, with a 128px gap between neighbouring cards' edges, after the ~133pt Wispr holds on desktop and phone). A card is square at the centre and shears up to 8° as it moves away (`components/effects/CommentsFloat.tsx`).
- A case study or Writing post scrolls into the next entry through a sticky gate. The progress line fills with the scroll, and the URL follows once it is passed (`components/DetailChain.tsx`, `.chain-gate`).

### Responsive
The 800px reading column reaches full width from 848px. The 1024px wide layouts and opening media reach full width from 1072px. Row structure is identical at all widths (see Layout). A Stats block stacks below 640px, the Fun wall drops from 3 columns to 2 below 688px, and a Fun piece's page stacks below 1104px. The section rail appears from 1264px, where it clears the 800px text by 48px. It steps aside while a 1024px thumbnail passes beneath.

---

## Architecture

```
app/
  layout.tsx                            fonts, metadata defaults
  (site)/layout.tsx                     shared column for the four dock tabs
  (site)/page.tsx                       /          Home: the Gallery
  browse/profile/page.tsx              /browse/profile   Experience badge and comments
  (site)/writing/page.tsx               /writing
  lets-work/page.tsx                     /lets-work   services and contact
  (site)/fun/page.tsx                    /fun       Fun: side work as masonry, ?c= filters, no intro
  (site)/browse/page.tsx                 /browse    search and portfolio shortcuts
  fun/[slug]/page.tsx                   one Fun piece (detail page)
  work/[slug]/page.tsx                  experience detail
  tour/[focus]/page.tsx                 HR-mode walkthrough — the chain filtered by discipline, noindex
  writing/[slug]/page.tsx               writing detail
  not-found.tsx                         404 — growing oak animation with a reduced-motion still
  keystatic/[[...params]]/page.tsx      admin UI
  api/keystatic/[...params]/route.ts    admin API
  sitemap.ts · robots.ts · feed.xml/route.ts · llms.txt/route.ts
components/  Comments Column Header Intro RowList home/PreviewGallery Prose Signature ShimmerLink SiteSquircle Demo VideoPlayer DetailChain ChainGate SectionRail Stats Engraving
             ai/ — AIExperience (mounted in app/layout.tsx) wraps AiDock, the icon+label bottom navigation
             effects/ — includes ViewCursor, the floating pointer label (mounted in app/layout.tsx)
             fun/ — FunWall (masonry + filters), FunPiece (a piece's page), FunVideo (on-screen silent loop)
lib/content.ts                          the ONLY module that reads content
content/     experience/ gallery/ writing/ settings.yaml
public/images/
keystatic.config.ts
```

Rules:
- SEO identity lives in `lib/site.ts` and `lib/structured-data.ts` (JSON-LD via `components/JsonLd.tsx`). **"Matt Tam"**, **"Matt Matt"**, **"Matt Matt Design"** and **"Matt Design"** are search names. Use the full name in metadata and on the lanyard badge. Other page copy calls him "Matt". No photo of him anywhere. See `doc/seo-plan.md`.
- Home leads with Matt's name and intro. Profile leads with the name on its badge. Other portfolio pages use their own title in the shared `text-title` style.
- Everything statically generated; `generateStaticParams` on both detail routes.
- Server components unless interactivity demands otherwise.
- Drafts hidden when `VERCEL_ENV === 'production'`, visible on previews.

---

## Content model (Keystatic collections)

**experience** — `title` (slug), `profileTitle?` (display name on the Profile badge), `label`, `order`, `start?`, `end?`, `role?`, `team?`, `hasPage`, `externalUrl?`, `disciplines` (`branding` | `uiux` | `frontend`, multiselect — which tour checklist rows find it; never shown; values in `lib/disciplines.ts`), `summary`, `cover?`, `body` (markdoc). Timeline (`start – end`), Role, and Team appear below the opening thumbnail, or above the body when there is no thumbnail. Empty figures are left out.

Case-study prose describes what an interaction feels like, never its measurements; exact numbers go in a Notes module written as a copyable AI prompt — read `doc/case-study-voice.md` before writing case-study copy. Case studies are built from named modules — `doc/case-study-modules.md` is the vocabulary Matt uses to ask for them (Stat row, Point row, Drawn point row, Step comparison, Framed recording, …); keep it current. Screen recordings take a short `caption` centred below the full-width video (Framed recording). The HKUST AIS thumbnail is the ISD dot hero (`{% isd-hero /%}`, `components/isd/`), a canvas animation; its data is packed into `public/isd/hero.json` by `scripts/pack-isd-hero.py` and tuned on the unlinked `/lab/isd-hero` review page. Case studies follow `doc/case-study-structure-plan.md`: a muted `####` eyebrow (Overview, Problem, …) directly above a `##` claim heading that says what the section concludes; the section rail lists the eyebrows. Body blocks: Stats, Points (`{% points %}{% point title text figure? /%}`, where `figure` is a token-drawn line drawing from `components/PointFigure.tsx`), Step comparison (`{% flows outcome note %}{% flow title steps="a | b" /%}`), Lottie sequence, Video.
**gallery** — `caption` (slug and fallback heading), `projectName` (thumbnail heading), `leadTestimonial?` (project lead’s comment), `image?`, `alt`, `date`, `homeOrder?` → `content/gallery/*.yaml`. The original homepage uses `homeOrder` ascending, then puts unordered items newest first. V2 sorts by date.
**writing** — `title` (slug), `lang` (`en`|`zh`), `publishedAt`, `draft`, `summary?` (list preview and meta description in the post's own language, with the opening paragraph as fallback), `cover?` (Writing thumbnail and share image), `body` (markdoc). The Writing list shows newest posts first, with the date above each title.
**comments** — `name` (slug, first name only), `role` ("CEO, Neardeal"), `comment` (multiline; line breaks kept), `rating` (half stars, optional), `logo?` (`public/images/comments/`), `initials` (shown when there is no logo), `order` → `content/comments/*.yaml`, shown on `/browse/profile`.
**fun** — `title` (slug), `subtitle`, `categories` (multiselect from `lib/fun-categories.ts`, with 3D, Motion, and Illustration), `date`, `image` (the picture, or a video's still — layout, palette and Resolution read it), `video?` (.mp4, silent loop on the wall), `videoHasSound` (enables the shared player on the piece page), `alt`, `more[]` (`{ image, alt }`, shown under the main one), `tools?`, `palette?` (hex override), `project?`, `externalUrl?` → `content/fun/*.yaml`, media in `public/images/fun/` and `public/videos/fun/`. Newest first.
**settings** (singleton) — `name`, `role`, `intro[]`, `socials[]`, `email`, `recognitions[]` (features, awards, and certificates), `letsWork` (service descriptions, rates, and optional booking link) → **`content/settings.yaml`** (no trailing slash on the singleton path means a file, not a directory)

The Profile badge and Home splash use the experience `label` to group projects. Dated groups appear newest first, followed by other groups in their CMS order. The `showOnProfile` setting controls whether a project appears on those cards.

`label` is a list-only category. It never appears on a detail page.

Gotchas:
- Quote numeric labels in frontmatter (`label: "2026"`), or YAML parses them as numbers and Keystatic rejects the entry.
- Chinese titles produce empty auto-slugs — the slug field must be typed by hand.
- Keystatic bundles its own copy of Markdoc, so the body node needs one cast to `@markdoc/markdoc`'s `Node`. That cast lives in `lib/content.ts` and belongs nowhere else.

---

## Build order

1. Scaffold + tokens (verify before any component)
2. Fonts + CJK fallback
3. **Static shell** — hardcoded copy, pixel-matched to `raw/*.svg` at 1280px, no CMS
4. Keystatic + `lib/content.ts`, migrate copy into `content/`
5. Detail pages + `Prose`
6. Responsive, focus, metadata, sitemap, RSS, alt audit
7. Ship

Do not merge steps 3 and 4.

---

## Verify before calling anything done

- Measure the live DOM at 1280px against the numbers in the Layout section above. Wide layouts and opening media land at x=128 and are 1024px wide. Article text lands at x=240 and is 800px wide. Rows keep a 46px pitch.
- Switch tabs and check that each page starts with its own heading, with the name and intro on Home.
- 375px — no horizontal scroll, labels stack above titles, dividers run full width.
- `pnpm build` — zero type errors, all detail routes prerendered.
- Keyboard tab-through — visible focus ring on every link.

**Never run `pnpm build` while `pnpm dev` is running.** They share `.next`, and the build wipes it out from under the dev server, producing a cascade of bogus `Cannot find module './NNN.js'` errors. Stop the dev server, build, then restart.

The build succeeds without the `KEYSTATIC_*` vars — `app/api/keystatic/[...params]/route.ts` builds its handler on first request precisely so that missing CMS credentials cannot fail the public site's build. Do not move that construction back to module scope.

Storage is GitHub in every environment. `pnpm dev` with no credentials serves the setup wizard at `/keystatic/setup`, which creates the GitHub app and writes `.env`. `KEYSTATIC_STORAGE=local pnpm dev` edits files on disk with no GitHub account involved.

---

## Deploy

Vercel + GitHub auto-deploy. Cloudflare DNS: `A @ → 76.76.21.21`, `CNAME www → cname.vercel-dns.com`, both **DNS-only (grey cloud)** — the orange cloud breaks cert issuance. SSL/TLS **Full (strict)**.
