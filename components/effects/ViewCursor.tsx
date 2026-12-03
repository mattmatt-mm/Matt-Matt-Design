"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteSquircle } from "@/components/SiteSquircle";

/**
 * Elements with data-cursor show a decorative label beside the native mouse
 * pointer. The label blends directly with the page beneath it.
 */
export function ViewCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!el || !query.matches) return;

    let point: { x: number; y: number } | null = null;
    let frame = 0;
    let clickFrame = 0;

    const evaluate = () => {
      frame = 0;
      if (!point) return;
      const { x, y } = point;
      const hit = document.elementFromPoint(x, y);
      const nextLabel = hit?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      if (nextLabel) {
        el.style.translate = `${x}px ${y}px`;
        setLabel(nextLabel);
      }
      setVisible(Boolean(nextLabel));
    };

    const schedule = () => {
      if (point && !frame) frame = requestAnimationFrame(evaluate);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      point = { x: e.clientX, y: e.clientY };
      schedule();
    };

    const onLeave = () => {
      point = null;
      setVisible(false);
    };
    // A click can put something new under a still pointer (the image zoom
    // opening or closing), so look again once it has rendered.
    const onClick = () => {
      cancelAnimationFrame(clickFrame);
      clickFrame = requestAnimationFrame(schedule);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    // Scrolling moves the page under a still pointer.
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("click", onClick);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(clickFrame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("click", onClick);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // A new page may not have a target under the pointer.
  useEffect(() => setVisible(false), [pathname]);

  return (
    <div
      ref={ref}
      className="view-cursor"
      data-visible={visible ? "" : undefined}
      aria-hidden="true"
    >
      <SiteSquircle className="view-cursor-label">{label}</SiteSquircle>
    </div>
  );
}
