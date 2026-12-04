"use client";

import { getSvgPath } from "figma-squircle";
import { type CSSProperties, type MouseEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { PortfolioBrowse } from "@/components/PortfolioBrowse";
import { type PortfolioAction } from "@/components/ai/PortfolioActions";
import { SITE_SQUIRCLE_RADIUS, SITE_SQUIRCLE_SMOOTHING, SiteSquircle } from "@/components/SiteSquircle";
import type { PortfolioSearchEntry } from "@/lib/content";
import styles from "./BrowseSheet.module.css";

export const BROWSE_SHEET_ID = "portfolio-browse-sheet";
const SHEET_INSET = 8;
const INNER_RADIUS = SITE_SQUIRCLE_RADIUS - SHEET_INSET;
const sheetStyle = { "--browse-sheet-inset": `${SHEET_INSET}px` } as CSSProperties;

function durationInMilliseconds(cssTime: string) {
  const time = cssTime.trim();
  const duration = Number.parseFloat(time);
  // The production CSS can serialize milliseconds as seconds.
  return time.endsWith("s") && !time.endsWith("ms") ? duration * 1000 : duration;
}

function surfacePath(box: DOMRect, radius: number, smoothing: number) {
  const path = getSvgPath({ width: box.width, height: box.height, cornerRadius: radius, cornerSmoothing: smoothing });
  // The squircle’s M and L coordinates are absolute. Its corner curves are relative.
  const positioned = path.replace(/([ML]) ([\d.]+) ([\d.]+)/g, (_, command: string, x: string, y: string) =>
    `${command} ${Number(x) + box.left} ${Number(y) + box.top}`,
  );
  return `path("${positioned}")`;
}

type BrowseSheetProps = {
  dock: RefObject<HTMLElement | null>;
  entries: PortfolioSearchEntry[];
  open: boolean;
  onDismiss: () => void;
  onNavigate: () => void;
  onAction: (action: PortfolioAction) => void;
  onClosed: () => void;
};

export function BrowseSheet({ dock, entries, open, onDismiss, onNavigate, onAction, onClosed }: BrowseSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const dockFace = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => () => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    if (dialog.current) delete dialog.current.dataset.morphing;
    delete document.documentElement.dataset.browseSheet;
  }, []);

  useLayoutEffect(() => {
    const screen = dialog.current;
    const source = dock.current;
    const destination = panel.current;
    const lift = shadow.current;
    const shape = plane.current;
    const face = dockFace.current;
    const body = content.current;
    if (!screen || !source || !destination || !lift || !shape || !face || !body || (!open && !screen.open)) return;

    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tokens = getComputedStyle(root);
    root.dataset.browseSheet = open ? "open" : "closing";

    const settle = () => {
      delete screen.dataset.morphing;
      face.replaceChildren();
    };

    if (!open) {
      const finishClose = () => {
        screen.close();
        delete root.dataset.browseSheet;
        const opening = animations.current;
        animations.current = [];
        settle();
        opening.forEach((animation) => animation.cancel());
      };
      if (reduced) {
        finishClose();
        return;
      }

      // If dismissed while opening, fade the shape at its current size.
      const opening = animations.current;
      opening.forEach((animation) => animation.pause());
      const target = opening.length ? screen : destination;
      const panelShadow = opening.length ? "" : "var(--filter-elevated) ";
      const fade = target.animate(
        [
          { opacity: 1, filter: `${panelShadow}blur(0px)` },
          { opacity: 0, filter: `${panelShadow}blur(var(--ai-blur))` },
        ],
        {
          duration: durationInMilliseconds(tokens.getPropertyValue("--ai-close-dur")),
          easing: tokens.getPropertyValue("--ai-ease").trim(),
          fill: "both",
        },
      );
      void fade.finished.then(() => {
        finishClose();
        fade.cancel();
      }, () => {});
      return () => fade.cancel();
    }

    if (screen.open) {
      animations.current.forEach((animation) => animation.play());
      return;
    }

    screen.showModal();
    setVisible(true);
    const dockBox = source.getBoundingClientRect();
    const sheetBox = destination.getBoundingClientRect();
    if (reduced || !dockBox.width || !dockBox.height) return;

    // Animate a viewport-sized clipping plane. The actual squircle and its
    // text keep their dimensions throughout the transition.
    const capsule = surfacePath(dockBox, dockBox.height / 2, 0);
    const squircle = surfacePath(sheetBox, SITE_SQUIRCLE_RADIUS, SITE_SQUIRCLE_SMOOTHING);
    const dockShadow = tokens.getPropertyValue("--filter-navigation").trim();
    const sheetShadow = tokens.getPropertyValue("--filter-elevated").trim();
    const contentEasing = tokens.getPropertyValue("--ai-ease").trim();
    const options: KeyframeAnimationOptions = {
      duration: durationInMilliseconds(tokens.getPropertyValue("--ai-open-dur")),
      easing: tokens.getPropertyValue("--detail-splash-ease").trim(),
      fill: "both",
    };

    // Keep the live dock’s face inside the expanding surface as its icons leave.
    Object.assign(face.style, {
      left: `${dockBox.left}px`, top: `${dockBox.top}px`,
      width: `${dockBox.width}px`, height: `${dockBox.height}px`,
    });
    const dockStyle = getComputedStyle(source);
    for (const token of ["--dock-count", "--dock-active"]) {
      face.style.setProperty(token, dockStyle.getPropertyValue(token));
    }
    face.replaceChildren(source.cloneNode(true));
    screen.dataset.morphing = "";
    const hidden = { opacity: 0, transform: "translateY(var(--ai-travel))", filter: "blur(var(--ai-blur))" };
    const shown = { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" };
    const textFrames = [hidden, { ...hidden, offset: 0.42, easing: contentEasing }, shown];
    const dockHidden = { ...hidden, transform: "translateY(calc(-1 * var(--ai-travel)))" };
    const faceFrames = [shown, { ...dockHidden, offset: 0.62 }, dockHidden];
    const run = [
      shape.animate([{ clipPath: capsule }, { clipPath: squircle }], options),
      lift.animate([{ filter: dockShadow }, { filter: sheetShadow }], options),
      face.animate(faceFrames, { ...options, easing: contentEasing }),
      body.animate(textFrames, { ...options, easing: "linear" }),
    ];
    animations.current = run;
    void Promise.allSettled(run.map((animation) => animation.finished)).then(() => {
      if (animations.current !== run) return;
      animations.current = [];
      settle();
      run.forEach((animation) => animation.cancel());
    });
  }, [dock, open]);

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (!open || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target === event.currentTarget) {
      onDismiss();
      return;
    }
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target === "_blank") return;
    if (link.href === window.location.href) {
      event.preventDefault();
      onDismiss();
    } else {
      onNavigate();
    }
  }

  return (
    <dialog
      ref={dialog}
      id={BROWSE_SHEET_ID}
      aria-label="Browse"
      className={styles.dialog}
      data-lenis-prevent
      onClickCapture={handleClick}
      onCancel={(event) => { event.preventDefault(); onDismiss(); }}
      onClose={(event) => {
        if (event.currentTarget.open) return;
        setVisible(false);
        onClosed();
      }}
    >
      <div ref={shadow} className={styles.morph} aria-hidden="true" inert>
        <div ref={plane} className={styles.plane}><div ref={dockFace} className={styles.dockFace} /></div>
      </div>
      {(open || visible) && (
        <div ref={panel} className={styles.lift} style={sheetStyle} inert={!open}>
          <SiteSquircle className={styles.surface}>
            <div ref={content} className={styles.content}>
              <PortfolioBrowse entries={entries} cornerRadius={INNER_RADIUS} onDismiss={onDismiss} onAction={onAction} />
            </div>
          </SiteSquircle>
        </div>
      )}
    </dialog>
  );
}
