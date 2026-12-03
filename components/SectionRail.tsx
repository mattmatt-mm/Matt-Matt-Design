"use client";

import { SectionRail as Rail, type SectionRailItem } from "@mattmattdesign/section-rail";
import { useEffect, useRef, useState } from "react";

/** How far down the viewport a heading must pass to become the current one. */
const READ_LINE = 0.3;

/** Supplies the current detail-chain headings and hides the rail over breakout media. */
export function SectionRail() {
  const [sections, setSections] = useState<SectionRailItem[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [covered, setCovered] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let entry: HTMLElement | null = null;
    let headings: HTMLElement[] = [];
    let media: HTMLElement[] = [];
    let frame = 0;

    const update = () => {
      frame = 0;
      const articles = [
        ...document.querySelectorAll<HTMLElement>("[data-chain-entry]"),
      ];
      // The same rule DetailChain uses to hand over the URL: the last entry
      // whose gate is open, or the first, which has no gate.
      const active =
        articles.filter((a, i) => i === 0 || a.dataset.gate === "open").pop() ??
        null;

      if (active !== entry) {
        entry = active;
        headings = active
          ? [...active.querySelectorAll<HTMLElement>(".prose h2[id]")]
          : [];
        media = active
          ? [
              ...active.querySelectorAll<HTMLElement>(
                ".writing-cover, .prose img, .prose .video-player, .prose .lottie-sequence, .prose .isd-dot-hero",
              ),
            ]
          : [];
        setSections(
          headings.map((h) => {
            // A claim heading with a muted eyebrow above it is listed by its
            // eyebrow ("Problem"), which keeps the rail short.
            const eyebrow = h.previousElementSibling;
            const label =
              eyebrow?.tagName === "H4" ? eyebrow.textContent : h.textContent;
            return { id: h.id, text: label ?? "" };
          }),
        );
        // The rail only measures once it has rendered with these sections.
        requestAnimationFrame(schedule);
      }

      const line = window.innerHeight * READ_LINE;
      const passed = headings.filter(
        (h) => h.getBoundingClientRect().top <= line,
      );
      setCurrent((passed.pop() ?? headings[0])?.id ?? null);

      const rail = ref.current?.getBoundingClientRect();
      setCovered(
        !!rail &&
          rail.width > 0 &&
          media.some((m) => {
            const r = m.getBoundingClientRect();
            return (
              r.left < rail.right &&
              r.top < rail.bottom &&
              r.bottom > rail.top
            );
          }),
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <Rail
      ref={ref}
      className="section-rail-fixed"
      sections={sections}
      current={current}
      covered={covered}
    />
  );
}
