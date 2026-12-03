"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * A Fun tile travels into the picture or looping video on its piece's page.
 * The View Transitions API pairs the source and destination after navigation.
 */

const NAME = "case-thumb";
/** Give up waiting for the new page after this long and let it fade in. */
const WAIT_MS = 1500;

/** The page's landing element once it has rendered, null if it has none. */
function landingOf(key: string): HTMLElement | null | undefined {
  const hero = document.querySelector(`[data-fun-hero="${CSS.escape(key)}"]`);
  return hero ? hero.querySelector<HTMLElement>("img, video") : undefined;
}

// Rendering is paused while the transition waits for the new page, so no
// animation frame fires until it is done: poll on a timer instead.
function tick() {
  return new Promise<void>((resolve) => setTimeout(resolve, 16));
}

async function waitForLanding(key: string) {
  const until = performance.now() + WAIT_MS;
  while (performance.now() < until) {
    // Once the entry exists the page has rendered: an entry with no image
    // thumbnail will never grow one, so stop looking.
    const landing = landingOf(key);
    if (landing !== undefined) return landing;
    await tick();
  }
  return null;
}

export function ThumbnailMorph() {
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
        'a[data-morph^="fun:"]',
      );
      const source = link?.querySelector<HTMLElement>("img, video");
      const slug = link?.dataset.morph?.slice(4);
      if (!link || !source || !slug) return;

      // Take the click from next/link, which skips a prevented event.
      event.preventDefault();
      const href = link.getAttribute("href")!;
      source.style.viewTransitionName = NAME;

      let target: HTMLElement | null = null;
      const transition = document.startViewTransition(async () => {
        router.push(href);
        target = await waitForLanding(slug);
        if (target instanceof HTMLImageElement) {
          // A lazy image may not have loaded yet; the morph should land on
          // pixels, not an empty box.
          target.loading = "eager";
          await Promise.race([
            target.decode().catch(() => {}),
            new Promise((resolve) => setTimeout(resolve, WAIT_MS)),
          ]);
        }
        if (target) {
          target.style.viewTransitionName = NAME;
        }
        // Let the router's scroll to the top land before the new capture.
        await tick();
      });
      transition.finished.finally(() => {
        source.style.viewTransitionName = "";
        if (target) target.style.viewTransitionName = "";
      });
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
