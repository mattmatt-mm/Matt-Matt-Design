"use client";

import Link from "next/link";
import { SunsetShimmer } from "@/components/effects/SunsetShimmer";
import { type ComponentPropsWithRef, type Ref, useCallback, useEffect, useRef, useState } from "react";

/** Set once the intro links have greeted a visitor, so they only ever do it once. */
const FIRST_VISIT_KEY = "mmd:intro-shimmer-seen";

/** The library's own defaults, restated because the stop timing derives from them. */
const SWEEP_MS = 1450;
const PAUSE_BETWEEN_MS = 700;
const CYCLE_MS = SWEEP_MS + PAUSE_BETWEEN_MS;
/** Covers the few frames between mounting the shimmer and the sweep starting. */
const SETTLE_MS = 80;

/**
 * Answered once per page load and cached, so every link in the intro reads the
 * same answer — otherwise the first one to run its effect would claim the flag
 * and the rest would think they were greeting a returning visitor.
 */
let firstVisit: boolean | null = null;

function isFirstVisit(): boolean {
  if (firstVisit === null) {
    try {
      firstVisit = window.localStorage.getItem(FIRST_VISIT_KEY) === null;
      if (firstVisit) window.localStorage.setItem(FIRST_VISIT_KEY, "1");
    } catch {
      // Storage denied — treat it as a return visit and stay quiet.
      firstVisit = false;
    }
  }
  return firstVisit;
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * A link that a sunset gradient sweeps across while the pointer rests on it.
 * The intro links also play one sweep on a visitor's first landing.
 */
export function ShimmerLink({
  href,
  children,
  className,
  ref,
  labelProps,
  playOnFirstVisit = true,
}: {
  href: string;
  children: string;
  className?: string;
  ref?: Ref<HTMLAnchorElement>;
  labelProps?: Pick<ComponentPropsWithRef<"span">, "className" | "ref">;
  playOnFirstVisit?: boolean;
}) {
  const [sweeping, setSweeping] = useState(false);
  const sweepingNow = useRef(false);
  const startedAt = useRef(0);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const start = useCallback(() => {
    clearTimeout(stopTimer.current);
    if (sweepingNow.current) return; // already running; the pending stop is cancelled
    sweepingNow.current = true;
    startedAt.current = performance.now();
    setSweeping(true);
  }, []);

  // The band only clears the text at the end of a sweep, so stopping anywhere
  // else would cut a gradient off mid-word. Wait out the sweep in progress; in
  // the idle gap the text is already plain and we can drop it straight away.
  const stop = useCallback(() => {
    if (!sweepingNow.current) return;
    const phase = (performance.now() - startedAt.current) % CYCLE_MS;
    const delay = phase >= SWEEP_MS ? 0 : SWEEP_MS - phase + SETTLE_MS;
    clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(() => {
      sweepingNow.current = false;
      setSweeping(false);
    }, delay);
  }, []);

  useEffect(() => {
    if (playOnFirstVisit && !reducedMotion() && isFirstVisit()) {
      start();
      stop(); // one sweep, then plain text for good
    }
    return () => clearTimeout(stopTimer.current);
  }, [playOnFirstVisit, start, stop]);

  const enter = () => {
    if (!reducedMotion()) start();
  };

  const Anchor = /^\/(?![/\\])/.test(href) ? Link : "a";
  const label = sweeping ? (
    <SunsetShimmer pauseBetween={PAUSE_BETWEEN_MS}>{children}</SunsetShimmer>
  ) : children;

  return (
    <Anchor
      ref={ref}
      href={href}
      className={className}
      onPointerEnter={enter}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      {labelProps ? <span {...labelProps}>{label}</span> : label}
    </Anchor>
  );
}
