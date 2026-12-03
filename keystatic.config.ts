import { config, fields, collection, singleton } from "@keystatic/core";
import { block, repeating, wrapper } from "@keystatic/core/content-components";
import { componentCatalog } from "./lib/component-library";
import { DISCIPLINES } from "./lib/disciplines";
import { FUN_CATEGORIES } from "./lib/fun-categories";
import { INTERFACE_DEMOS } from "./lib/interface-demos";
import { letsWorkDefaults } from "./lib/lets-work";

/**
 * A row of figures for a case study or post. `stats` holds two to four `stat`
 * blocks; components/Stats.tsx renders them.
 */
/**
 * Lottie clips that play one after another and loop: `lottie` holds the
 * `clip` blocks in order; components/LottieSequence.tsx plays them.
 */
const lottieComponents = {
  lottie: repeating({
    label: "Lottie sequence",
    description: "Lottie animations that play one after another, then loop.",
    children: ["clip"],
    validation: { children: { min: 1, max: 8 } },
    schema: {
      title: fields.text({
        label: "Description",
        description: "What the animation shows, for screen readers.",
      }),
    },
  }),
  clip: block({
    label: "Lottie clip",
    description: "One Lottie file (.json) inside a Lottie sequence.",
    schema: {
      src: fields.file({
        label: "Lottie file (.json)",
        directory: "public/lottie",
        publicPath: "/lottie/",
        validation: { isRequired: true },
      }),
    },
  }),
};

/**
 * Short points in equal columns (`points` of `point`), and a problem drawn as
 * two step lists meeting in one outcome (`flows` of `flow`).
 * components/Points.tsx and components/Flows.tsx render them.
 */
const explainerComponents = {
  "rail-boundary": block({
    label: "Section rail trial",
    description: "Shows one iteration of the section rail.",
    schema: {
      variant: fields.select({
        label: "Iteration",
        options: [
          { label: "Always-visible headings", value: "headings" },
          { label: "Wide lines", value: "wide" },
          { label: "Two-stage reveal", value: "staged" },
        ],
        defaultValue: "staged",
      }),
      sections: fields.array(fields.text({ label: "Heading" }), {
        label: "Example links",
        description: "Use the exact section headings from this article.",
        itemLabel: (props) => props.value || "Heading",
      }),
    },
  }),
  "isd-hero": block({
    label: "ISD dot hero",
    description:
      "The animated ISD dot story (one dot to the ISD logo). Built for the HKUST AIS case study; place it above the first section to open the page with it.",
    schema: {},
  }),
  notes: wrapper({
    label: "Notes",
    description:
      "The exact numbers behind an interaction, as an Apple Notes card with a Copy prompt button. Write it as an instruction someone could paste into their AI.",
    schema: {
      title: fields.text({ label: "Title", description: "e.g. Panel recipe" }),
    },
  }),
  points: repeating({
    label: "Points",
    description:
      "Two to four short points side by side: a process, principles, insights or lessons.",
    children: ["point"],
    validation: { children: { min: 2, max: 4 } },
    schema: {},
  }),
  point: block({
    label: "Point",
    description: "One point inside Points.",
    schema: {
      title: fields.text({
        label: "Title",
        description: "Two to four words, in black. e.g. Think in systems",
        validation: { isRequired: true },
      }),
      text: fields.text({
        label: "Line",
        description: "One sentence, in grey, under the title.",
      }),
      figure: fields.select({
        label: "Drawing",
        description: "An optional line drawing above the title.",
        options: [
          { label: "None", value: "" },
          { label: "A pile of people", value: "crowd" },
          { label: "Promises slipping off a line", value: "promises" },
          { label: "Screens against one message", value: "message" },
        ],
        defaultValue: "",
      }),
    },
  }),
  flows: repeating({
    label: "Step comparison",
    description:
      "Two lists of steps side by side that end in one shared step, e.g. the old way against yours.",
    children: ["flow"],
    validation: { children: { min: 2, max: 2 } },
    schema: {
      outcome: fields.text({
        label: "Shared last step",
        description: "Where both lists end up. e.g. Integrate, deploy & test",
      }),
      note: fields.text({
        label: "Note",
        description: "Grey line under the shared step.",
      }),
    },
  }),
  flow: block({
    label: "Step list",
    description: "One side of a Step comparison.",
    schema: {
      title: fields.text({
        label: "Title",
        validation: { isRequired: true },
      }),
      steps: fields.text({
        label: "Steps",
        description: "Separate the steps with a | e.g. Wire the sensor | Install drivers",
        validation: { isRequired: true },
      }),
    },
  }),
};

const statsComponents = {
  stats: repeating({
    label: "Stats",
    description: "Two to four figures in a row, e.g. revenue or users.",
    children: ["stat"],
    validation: { children: { min: 2, max: 4 } },
    schema: {},
  }),
  stat: block({
    label: "Stat",
    description: "One figure inside Stats.",
    schema: {
      value: fields.text({
        label: "Figure",
        description: "The number, in black. e.g. US$48K",
        validation: { isRequired: true },
      }),
      label: fields.text({
        label: "Caption",
        description: "The grey line under it. e.g. revenue in three months",
      }),
    },
  }),
};

/**
 * GitHub storage everywhere, so /keystatic behaves the same locally and live.
 * Running `pnpm dev` with no credentials shows Keystatic's setup wizard, which
 * creates the GitHub app and writes the KEYSTATIC_* values into .env.
 *
 * `KEYSTATIC_STORAGE=local pnpm dev` edits the files on disk directly instead,
 * with no GitHub account involved.
 */
const storage =
  process.env.KEYSTATIC_STORAGE === "local"
    ? ({ kind: "local" } as const)
    : ({
        kind: "github",
        repo: { owner: "mattmatt-mm", name: "Matt-Matt-Design" },
      } as const);

export default config({
  storage,

  ui: {
    brand: { name: "mattmattdesign" },
    navigation: {
      Content: ["experience", "gallery", "fun", "writing", "comments"],
      Site: ["settings", "aiKnowledge"],
    },
  },

  singletons: {
    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      format: { data: "yaml" },
      schema: {
        name: fields.text({ label: "Name" }),
        role: fields.text({ label: "Role" }),
        intro: fields.array(
          fields.text({ label: "Paragraph", multiline: true }),
          {
            label: "Intro paragraphs",
            itemLabel: (props) => props.value.slice(0, 48) || "Empty",
          },
        ),
        socials: fields.array(
          fields.object({
            label: fields.text({ label: "Label" }),
            url: fields.url({ label: "URL" }),
          }),
          {
            label: "Social links",
            itemLabel: (props) => props.fields.label.value || "Link",
          },
        ),
        email: fields.text({ label: "Email" }),
        recognitions: fields.array(
          fields.object({
            name: fields.text({ label: "Name", validation: { isRequired: true } }),
            description: fields.text({ label: "Sticker description", description: "One sentence shown below the year." }),
            kind: fields.select({
              label: "Type",
              options: [
                { label: "Feature", value: "feature" },
                { label: "Award", value: "award" },
                { label: "Certificate", value: "certificate" },
              ],
              defaultValue: "feature",
            }),
            issuer: fields.text({ label: "Issuer", validation: { isRequired: true } }),
            issuerUrl: fields.url({ label: "Issuer or program website" }),
            year: fields.integer({ label: "Year", validation: { min: 1900, max: 9999 } }),
            sticker: fields.select({
              label: "Card sticker",
              options: [
                { label: "None", value: "none" },
                { label: "INSIDE LVMH", value: "inside-lvmh" },
                { label: "Wall of Portfolios", value: "wall-of-portfolios" },
              ],
              defaultValue: "none",
            }),
          }),
          {
            label: "Recognition and certificates",
            itemLabel: (props) => props.fields.name.value || "Recognition",
          },
        ),
        letsWork: fields.object(
          {
            bookingUrl: fields.url({ label: "Free meeting booking link" }),
            introMeetingDescription: fields.text({
              label: "Free meeting description",
              defaultValue: letsWorkDefaults.introMeetingDescription,
            }),
            consultingDescription: fields.text({
              label: "UI/UX consulting description",
              defaultValue: letsWorkDefaults.consultingDescription,
            }),
            consultingPrice: fields.text({
              label: "UI/UX consulting price",
              defaultValue: letsWorkDefaults.consultingPrice,
            }),
            websiteDescription: fields.text({
              label: "Website design sprint description",
              defaultValue: letsWorkDefaults.websiteDescription,
            }),
            websitePrice: fields.text({
              label: "Website design sprint price",
              defaultValue: letsWorkDefaults.websitePrice,
            }),
            subscriptionDescription: fields.text({
              label: "Design subscription description",
              defaultValue: letsWorkDefaults.subscriptionDescription,
            }),
            subscriptionPrice: fields.text({
              label: "Design subscription price",
              defaultValue: letsWorkDefaults.subscriptionPrice,
            }),
          },
          { label: "Let’s work" },
        ),
      },
    }),
    aiKnowledge: singleton({
      label: "AI knowledge",
      path: "content/ai-knowledge",
      format: { data: "yaml" },
      schema: {
        reviewedAt: fields.date({
          label: "Knowledge set reviewed",
          description:
            "Review the complete set on this date before publishing changes.",
        }),
        voiceRules: fields.array(fields.text({ label: "Rule" }), {
          label: "Voice rules",
          itemLabel: (props) => props.value || "Rule",
        }),
        unknownFallback: fields.text({
          label: "Unknown-information fallback",
          multiline: true,
          description:
            "Meaning to preserve in the visitor's language. The model may translate it but may not add facts.",
        }),
        facts: fields.array(
          fields.object({
            id: fields.text({
              label: "Internal ID",
              description: "Stable lowercase ID, for example current-role.",
            }),
            topic: fields.text({ label: "Topic" }),
            aliases: fields.array(fields.text({ label: "Phrase" }), {
              label: "Visitor phrases",
              itemLabel: (props) => props.value || "Phrase",
            }),
            policy: fields.select({
              label: "Policy",
              options: [
                { label: "Answer from approved text", value: "answer" },
                { label: "Ask the visitor to contact Matt", value: "contact_only" },
                { label: "Never answer", value: "never_answer" },
              ],
              defaultValue: "answer",
            }),
            answer: fields.text({
              label: "Approved fact",
              multiline: true,
              description: "Required only when Policy is Answer.",
            }),
            source: fields.text({
              label: "Source",
              description: "Portfolio route or note supporting this fact.",
            }),
            lastReviewed: fields.date({ label: "Last reviewed" }),
          }),
          {
            label: "Approved facts and policies",
            itemLabel: (props) =>
              props.fields.topic.value || props.fields.id.value || "Fact",
          },
        ),
      },
    }),
  },

  collections: {
    experience: collection({
      label: "Experience",
      path: "content/experience/*",
      slugField: "title",
      format: { contentField: "body" },
      columns: ["title", "label"],
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "URL slug",
            description: "The web address for this entry's page.",
          },
        }),
        profileTitle: fields.text({
          label: "Profile title",
          description: "Name on the Profile badge. Leave empty to use the entry title.",
        }),
        showOnProfile: fields.checkbox({
          label: "Show on the experience card",
          defaultValue: true,
          description: "Show this project on the Profile card and Home splash.",
        }),
        label: fields.text({
          label: "Label",
          multiline: true,
          description:
            "Group shown to the left of project names on the Profile badge, such as 2026.",
        }),
        order: fields.integer({
          label: "Sort order",
          defaultValue: 0,
          description: "Higher numbers appear first within a Profile group and in the guided walkthrough.",
        }),
        start: fields.text({
          label: "Start",
          description:
            "When the project began. Shown under the title as the Timeline, e.g. Sep 2025 – Feb 2026",
        }),
        end: fields.text({
          label: "End",
          description: "When it ended, e.g. Feb 2026, or Present.",
        }),
        role: fields.text({
          label: "Role",
          description: "What you did, shown under the title. e.g. Product, UI/UX, Website",
        }),
        team: fields.text({
          label: "Team",
          description: "Who you worked with, e.g. 10 people",
        }),
        hasPage: fields.checkbox({
          label: "Give this entry its own page",
          defaultValue: true,
        }),
        externalUrl: fields.url({
          label: "External link",
          description:
            "If set, the row links here instead of to a page on this site.",
        }),
        disciplines: fields.multiselect({
          label: "Disciplines",
          description:
            "Which guided-tour chips this case study appears under. Never shown on the page.",
          options: DISCIPLINES.map((d) => ({ label: d.label, value: d.value })),
        }),
        summary: fields.text({ label: "Summary", multiline: true }),
        cover: fields.image({
          label: "Cover image",
          directory: "public/images/experience",
          publicPath: "/images/experience/",
        }),
        body: fields.markdoc({
          label: "Body",
          components: {
            ...statsComponents,
            ...explainerComponents,
            ...lottieComponents,
            // Registered so the editor offers it and keeps the tag on save.
            video: block({
              label: "Video",
              description:
                "A screen recording with play, scrub and fullscreen controls. It plays silently while on screen.",
              schema: {
                src: fields.file({
                  label: "Video file (.mp4)",
                  directory: "public/videos/experience",
                  publicPath: "/videos/experience/",
                  validation: { isRequired: true },
                }),
                poster: fields.image({
                  label: "Still image",
                  description:
                    "Shown before the video loads. Optional, but avoids a black box on slow connections.",
                  directory: "public/videos/experience",
                  publicPath: "/videos/experience/",
                }),
                title: fields.text({
                  label: "Description",
                  description: "What the recording shows, for screen readers.",
                }),
                caption: fields.text({
                  label: "Caption",
                  description:
                    "A few words centred below the recording, e.g. \"Live board preview\".",
                }),
              },
            }),
          },
        }),
      },
    }),

    gallery: collection({
      label: "Gallery",
      path: "content/gallery/*",
      slugField: "caption",
      format: { data: "yaml" },
      columns: ["caption", "projectName"],
      schema: {
        caption: fields.slug({ name: { label: "Caption" } }),
        projectName: fields.text({
          label: "Project name",
          description: "The heading shown below the thumbnail.",
        }),
        leadTestimonial: fields.relationship({
          label: "Project lead testimonial",
          collection: "comments",
          description: "Shows the project lead’s name linked to their testimonial.",
        }),
        disciplines: fields.multiselect({
          label: "Feed filters",
          description: "Leave blank to use the linked case study’s disciplines.",
          options: DISCIPLINES.map((d) => ({ label: d.label, value: d.value })),
        }),
        project: fields.relationship({
          label: "Links to case study",
          collection: "experience",
          description:
            "Optional. Pick an Experience entry and this image becomes a link to it. Ignored if that entry has no page of its own.",
        }),
        externalUrl: fields.url({
          label: "External link",
          description:
            "Optional. If set, the image links to this website in a new tab, instead of to a case study.",
        }),
        image: fields.image({
          label: "Image",
          directory: "public/images/gallery",
          publicPath: "/images/gallery/",
          description: "Leave empty to show a grey placeholder for now.",
        }),
        alt: fields.text({
          label: "Alt text",
          description:
            "Describe the image for people using a screen reader. Please fill this in whenever there is an image.",
        }),
        date: fields.date({
          label: "Date",
          description: "Used to sort entries by date when no homepage order takes priority.",
        }),
        homeOrder: fields.integer({
          label: "Original homepage order",
          description: "Smaller numbers come first. Leave blank to place this entry after explicitly ordered projects.",
          validation: { min: 1 },
        }),
      },
    }),

    fun: collection({
      label: "Fun",
      path: "content/fun/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "URL slug",
            description:
              "The web address when this piece is open, /fun/… For a Chinese title, type an English slug here yourself.",
          },
        }),
        subtitle: fields.text({
          label: "Subtitle",
          description: "The grey line under the title, e.g. 2nd place @ Hack Western 10",
        }),
        categories: fields.multiselect({
          label: "Categories",
          description: "Choose the Fun filters that should show this piece.",
          options: FUN_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
        }),
        date: fields.date({
          label: "Date",
          description: "Shown when the piece is open. Items without a wall position are sorted newest first.",
          validation: { isRequired: true },
        }),
        wallPosition: fields.integer({
          label: "Fun wall position",
          description: "Optional. Use 1 for the first slot, 2 for the second, and so on.",
          validation: { min: 1 },
        }),
        image: fields.image({
          label: "Image",
          directory: "public/images/fun",
          publicPath: "/images/fun/",
          description:
            "The picture. For a video, a still from it: the tile's shape and the colour dots are read from this.",
        }),
        video: fields.file({
          label: "Video (.mp4)",
          directory: "public/videos/fun",
          publicPath: "/videos/fun/",
          description:
            "Optional. The tile plays silently on a loop. Keep the file under about 10MB.",
        }),
        videoHasSound: fields.checkbox({
          label: "Video has a soundtrack",
          description: "Use the player with sound and seeking controls on the piece’s page.",
          defaultValue: false,
        }),
        alt: fields.text({
          label: "Alt text",
          multiline: true,
          description: "Describe the picture for people using a screen reader.",
        }),
        more: fields.array(
          fields.object({
            image: fields.image({
              label: "Image",
              directory: "public/images/fun",
              publicPath: "/images/fun/",
            }),
            alt: fields.text({ label: "Alt text", multiline: true }),
          }),
          {
            label: "More images",
            description: "Shown under the main one when the piece is open.",
            itemLabel: (props) => props.fields.alt.value.slice(0, 48) || "Image",
          },
        ),
        bookPages: fields.array(
          fields.object({
            image: fields.image({
              label: "Page image",
              directory: "public/images/fun",
              publicPath: "/images/fun/",
            }),
            alt: fields.text({ label: "Page description", multiline: true }),
          }),
          {
            label: "Photobook pages",
            description: "Optional. The reader opens in the hero. Add pages in reading order, including both covers.",
            itemLabel: (props) => props.fields.alt.value.slice(0, 48) || "Page",
          },
        ),
        tools: fields.text({
          label: "Tools",
          description: "Optional line when the piece is open, e.g. Figma, Blender",
        }),
        palette: fields.text({
          label: "Colours",
          description:
            "Optional. Up to four hex colours, e.g. #FF7A1A, #8B4513. Leave empty to pick them from the image.",
        }),
        project: fields.relationship({
          label: "Links to case study",
          collection: "experience",
          description: "Optional. Adds a View project link when the piece is open.",
        }),
        externalUrl: fields.url({
          label: "External link",
          description: "Optional. Adds a View website link instead.",
        }),
      },
    }),

    comments: collection({
      label: "Comments",
      path: "content/comments/*",
      slugField: "name",
      format: { data: "yaml" },
      columns: ["name", "role"],
      schema: {
        name: fields.slug({
          name: {
            label: "Name",
            description: "First name only, as it appears on the card.",
          },
        }),
        role: fields.text({
          label: "Role",
          description: "The grey line under the name, e.g. CEO, Neardeal.",
        }),
        comment: fields.text({
          label: "Comment",
          multiline: true,
          description:
            "In their own words. Line breaks show as typed; an empty line leaves a gap.",
        }),
        rating: fields.select({
          label: "Stars",
          options: [
            { label: "None", value: "" },
            { label: "5", value: "5" },
            { label: "4.5", value: "4.5" },
            { label: "4", value: "4" },
            { label: "3.5", value: "3.5" },
            { label: "3", value: "3" },
          ],
          defaultValue: "5",
        }),
        logo: fields.image({
          label: "Logo",
          directory: "public/images/comments",
          publicPath: "/images/comments/",
          description: "A square logo or picture. Leave empty to show initials.",
        }),
        initials: fields.text({
          label: "Initials",
          description: "Shown when there is no logo, e.g. Yo.",
        }),
        order: fields.integer({
          label: "Order",
          description: "Lower comes first.",
          defaultValue: 1,
        }),
      },
    }),

    writing: collection({
      label: "Writing",
      path: "content/writing/*",
      slugField: "title",
      format: { contentField: "body" },
      columns: ["title", "publishedAt"],
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "URL slug",
            description:
              "The web address for this post. For a Chinese title, type an English slug here yourself.",
          },
        }),
        lang: fields.select({
          label: "Language",
          options: [
            { label: "English", value: "en" },
            { label: "繁體中文", value: "zh" },
          ],
          defaultValue: "en",
        }),
        publishedAt: fields.date({
          label: "Published",
          description:
            "Shown above the title in the Writing list.",
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({
          label: "Draft",
          defaultValue: false,
          description: "Drafts are hidden on the live site.",
        }),
        summary: fields.text({
          label: "Summary",
          multiline: true,
          description:
            "One or two sentences for the Writing list, search results, and share cards. Write it in the post's own language. Leave empty to use the opening paragraph.",
        }),
        cover: fields.image({
          label: "Cover image",
          directory: "public/images/writing",
          publicPath: "/images/writing/",
          description:
            "Shown in the Writing list, at the top of the article, and in link previews. Leave empty for a text-only article and the site's default share card.",
        }),
        body: fields.markdoc({
          label: "Body",
          components: {
            ...statsComponents,
            ...explainerComponents,
            "component-card": block({
              label: "Component card",
              description: "Link to a page in the component library.",
              schema: {
                slug: fields.select({
                  label: "Component",
                  options: componentCatalog.map(({ slug, title }) => ({ label: title, value: slug })),
                  defaultValue: "section-rail",
                }),
              },
            }),
            "media-figure": wrapper({
              label: "Media figure",
              description: "Group an image or image pair with its caption.",
              schema: {},
            }),
            "media-caption": wrapper({
              label: "Media caption",
              description: "Text or a source credit centred below the media.",
              schema: {},
            }),
            "image-pair": wrapper({
              label: "Image pair",
              description: "Place two images side by side in the article.",
              schema: {},
            }),
            "ui-demo": block({
              label: "Interface comparison",
              description: "Two working controls that demonstrate an animation principle.",
              schema: {
                kind: fields.select({
                  label: "Principle",
                  options: Object.entries(INTERFACE_DEMOS).map(([value, { name }]) => ({
                    label: name,
                    value,
                  })),
                  defaultValue: "squash",
                }),
              },
            }),
            // Registered here too, so the editor keeps the tag intact on save
            // rather than treating it as unknown markup.
            demo: block({
              label: "Interactive example",
              description:
                "A side-by-side Don't/Do example the reader can play with.",
              schema: {
                kind: fields.select({
                  label: "Example",
                  options: [
                    { label: "Easing — linear vs ease-out", value: "easing" },
                    { label: "Duration — too slow vs right", value: "duration" },
                    { label: "Press — dead vs responsive", value: "press" },
                    {
                      label: "Transition — cut vs slide",
                      value: "transition",
                    },
                    {
                      label: "Squash — rigid vs deforming",
                      value: "squash",
                    },
                    {
                      label: "Anticipation — straight out vs wind-up",
                      value: "anticipation",
                    },
                    {
                      label: "Staging — everything leads vs one leads",
                      value: "staging",
                    },
                    {
                      label: "Stagger — together vs 60ms apart",
                      value: "stagger",
                    },
                    {
                      label: "Arcs — straight vs curved",
                      value: "arc",
                    },
                    {
                      label: "Secondary — competing vs supporting",
                      value: "secondary",
                    },
                    {
                      label: "Exaggeration — tint vs shake",
                      value: "shake",
                    },
                  ],
                  defaultValue: "easing",
                }),
              },
            }),
          },
        }),
      },
    }),
  },
});
