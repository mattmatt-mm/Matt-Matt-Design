# Section rail

A React 19 table of contents with pointer-driven line spacing and an elastic heading reveal. It renders standard fragment links. The host supplies the headings, the current section, and any placement or scroll tracking.

## Pack and install

From this workspace, run `pnpm --filter @mattmattdesign/section-rail pack --pack-destination /tmp`. The tarball includes compiled ESM, TypeScript declarations, and a CSS export. Install the generated `.tgz` in a React 19 app with `npm install /path/to/archive.tgz`.

## Use

```tsx
import { SectionRail } from "@mattmattdesign/section-rail";
import "@mattmattdesign/section-rail/styles.css";

const sections = [
  { id: "overview", text: "Overview" },
  { id: "details", text: "Details" },
];

export function Article() {
  return (
    <>
      <SectionRail sections={sections} current="overview" />
      <h2 id="overview">Overview</h2>
      <h2 id="details">Details</h2>
    </>
  );
}
```

Pass `covered` to step aside for overlapping content or `onNavigate` to handle link activation. Use `className` to position the rail. The CSS respects reduced motion and reads `--color-fg` and `--color-muted-readable` from the host when available.
