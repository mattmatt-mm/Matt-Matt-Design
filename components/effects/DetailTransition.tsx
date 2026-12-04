"use client";

import { useRouter } from "next/navigation";
import { createContext, type ReactNode, useCallback, useEffect, useRef } from "react";
import { originalPathname } from "@/lib/site-version";
import styles from "./DetailTransition.module.css";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const WIPE_DURATION = 710;
const REVEAL = { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)" };
const HEADING = "[data-chain-entry] > h1[data-page-heading]";
const ROUTE_TIMEOUT = 8_000;

type ActiveTransition = {
  controller: AbortController;
  covering: boolean;
  navigate: () => void;
};

export const OpenDetail = createContext<((href: string, replace?: boolean) => boolean) | null>(null);

function waitForHeading(pathname: string, previous: HTMLElement | null, signal: AbortSignal) {
  return new Promise<HTMLElement | null>((resolve) => {
    const content = document.querySelector("[data-lens-content]");
    if (!content || signal.aborted) {
      resolve(null);
      return;
    }

    function finish(heading: HTMLElement | null) {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      resolve(heading);
    }

    function cancel() {
      finish(null);
    }

    function check() {
      if (window.location.pathname.replace(/\/$/, "") !== pathname) return;
      const heading = content?.querySelector<HTMLElement>(HEADING);
      if (heading && heading !== previous) finish(heading);
      else if (content?.querySelector(".not-found-ground")) finish(null);
    }

    const interval = window.setInterval(check, 32);
    const timeout = window.setTimeout(cancel, ROUTE_TIMEOUT);
    signal.addEventListener("abort", cancel, { once: true });
    check();
  });
}

type Play = (element: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) => Promise<unknown>;

function revealContent(heading: HTMLElement, play: Play) {
  const blocks = heading.parentElement?.querySelectorAll<HTMLElement>(":scope > div > img, :scope > div > .prose > *");
  const visible = Array.from(blocks ?? []).filter((block) => block.getBoundingClientRect().top < window.innerHeight + 16);
  return [heading, ...visible].map((element, index) => play(element, [
    { opacity: 0, filter: "blur(4px)" },
    { opacity: 1, filter: "blur(0)" },
  ], { ...REVEAL, delay: Math.min(index * 70, 350) }));
}

export function DetailTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const layer = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const loading = useRef<HTMLDivElement>(null);
  const active = useRef<ActiveTransition | null>(null);

  useEffect(() => {
    const motion = window.matchMedia(REDUCED_MOTION);
    const cancel = () => active.current?.controller.abort();
    const skip = () => {
      active.current?.navigate();
      cancel();
    };
    const onMotionChange = () => { if (motion.matches) skip(); };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !active.current) return;
      event.preventDefault();
      skip();
    };
    motion.addEventListener("change", onMotionChange);
    window.addEventListener("popstate", cancel);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("keydown", onKeyDown);
      cancel();
    };
  }, []);

  const open = useCallback((href: string, replace?: boolean) => {
    const overlay = layer.current;
    const backdrop = shade.current;
    const cover = sheet.current;
    const indicator = loading.current;
    const root = document.documentElement;
    const url = new URL(href, window.location.href);
    const pathname = url.pathname.replace(/\/$/, "");
    if (
      !overlay || !backdrop || !cover || !indicator ||
      !overlay.animate || root.dataset.portfolioLaunch || window.matchMedia(REDUCED_MOTION).matches ||
      url.origin !== window.location.origin || url.hash || pathname === window.location.pathname.replace(/\/$/, "") ||
      !/^\/(work|writing)\/[^/]+$/.test(originalPathname(pathname))
    ) return false;

    if (active.current?.covering) return true;
    active.current?.controller.abort();

    const controller = new AbortController();
    const { signal } = controller;
    const animations: Animation[] = [];
    const previous = document.querySelector<HTMLElement>(HEADING);
    let loadingTimer = 0;
    let pushed = false;
    const navigate = () => {
      if (pushed) return;
      pushed = true;
      if (replace) router.replace(href);
      else router.push(href);
    };
    const run = { controller, navigate, covering: true };
    active.current = run;

    const play: Play = (element, keyframes, options) => {
      const animation = element.animate(keyframes, { ...options, fill: "both" });
      animations.push(animation);
      return animation.finished.catch(() => {});
    };

    signal.addEventListener("abort", () => {
      window.clearTimeout(loadingTimer);
      animations.forEach((animation) => animation.cancel());
      overlay.hidden = true;
      indicator.hidden = true;
      delete root.dataset.detailTransition;
      active.current = null;
    }, { once: true });

    router.prefetch(href);
    const wipeEasing = getComputedStyle(root).getPropertyValue("--detail-splash-ease").trim();
    root.dataset.detailTransition = "cover";
    overlay.hidden = false;

    const transition = async () => {
      try {
        void play(backdrop, [{ opacity: 0 }, { opacity: 0.48 }], { duration: 250 });
        await play(cover, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], {
          duration: WIPE_DURATION, easing: wipeEasing, delay: 250,
        });
        if (signal.aborted) return;

        navigate();
        loadingTimer = window.setTimeout(() => {
          indicator.hidden = false;
          void play(indicator, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
        }, 160);
        const heading = await waitForHeading(pathname, previous, signal);
        window.clearTimeout(loadingTimer);
        if (signal.aborted) return;

        if (heading) window.scrollTo({ top: 0, behavior: "instant" });
        const reveals = heading ? revealContent(heading, play) : [];

        // Keep the cue at its current opacity while the whole loading layer fades.
        indicator.getAnimations().forEach((animation) => animation.pause());
        await play(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-in-out" });
        if (signal.aborted) return;

        overlay.hidden = true;
        delete root.dataset.detailTransition;
        run.covering = false;
        await Promise.all(reveals);
      } finally {
        controller.abort();
      }
    };

    void transition().catch(() => { if (!pushed) navigate(); });
    return true;
  }, [router]);

  return (
    <OpenDetail.Provider value={open}>
      {children}
      <div ref={layer} className={styles.layer} data-detail-transition-layer hidden aria-hidden="true">
        <div ref={shade} className={styles.shade} />
        <div ref={sheet} className={styles.sheet}>
          <div ref={loading} className={styles.loading} hidden>Loading</div>
        </div>
      </div>
    </OpenDetail.Provider>
  );
}
