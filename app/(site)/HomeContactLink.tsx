"use client";

import { useEffect, useRef } from "react";
import { ShimmerLink } from "@/components/ShimmerLink";
import { letsWorkPath } from "@/lib/site";
import styles from "./home.module.css";

const label = "Let’s Work";

export function HomeContactLink() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    const text = labelRef.current;
    const context = document.createElement("canvas").getContext("2d");
    if (!link || !text || !context) return;

    const observer = new ResizeObserver(() => {
      const linkWidth = parseFloat(getComputedStyle(link).width);
      const { fontWeight, fontSize, fontFamily } = getComputedStyle(text);
      context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
      context.fontKerning = "normal";

      const { width, actualBoundingBoxLeft, actualBoundingBoxRight } = context.measureText(label);
      const inkWidth = actualBoundingBoxLeft + actualBoundingBoxRight;
      if (!(linkWidth > 0 && inkWidth > 0)) return;

      // Center the visible glyphs within the link, accounting for their side bearings.
      const scale = linkWidth / inkWidth;
      const inkCenterOffset = (actualBoundingBoxRight - actualBoundingBoxLeft - width) / 2;
      text.style.setProperty("--label-scale", String(scale));
      text.style.setProperty("--label-shift", `${-inkCenterOffset * scale}px`);
    });

    observer.observe(link);
    observer.observe(text);
    return () => observer.disconnect();
  }, []);

  return (
    <ShimmerLink
      ref={linkRef}
      href={letsWorkPath}
      className={`${styles.contactLink} press-shrink`}
      labelProps={{ ref: labelRef, className: styles.contactLabel }}
      playOnFirstVisit={false}
    >
      {label}
    </ShimmerLink>
  );
}
