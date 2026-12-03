"use client";

import { Pause } from "@phosphor-icons/react/dist/ssr/Pause";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { useEffect, useRef, useState } from "react";
import { createHeroWave } from "./hero-wave";
import styles from "./HeroWave.module.css";

const FRAME_INTERVAL_MS = 1_000 / 40;
const MORPH_SECONDS = 2.1;
const shapes = [
  { horizon: 0, dna: 1 },
  { horizon: 0, dna: 0 },
  { horizon: 1, dna: 0 },
] as const;

export function HeroWave({ showPlaybackControl = true }: { showPlaybackControl?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toggleRef = useRef<(() => void) | null>(null);
  const [controllable, setControllable] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createHeroWave(canvas);
    if (!renderer) return;

    const root = document.documentElement;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const colorPreference = matchMedia("(prefers-color-scheme: dark)");
    let dark = false;
    let visible = false;
    let measured = false;
    let manuallyPaused = false;
    let contextLost = false;
    let frame = 0;
    let lastTime = 0;
    let seconds = 0.35;
    let currentShape = 0;
    let morphAt = 1.65;
    let lift = 0;
    let targetLift = 0;

    function paint() {
      if (!measured || contextLost) return;
      if (reducedMotion.matches) {
        renderer?.draw({ seconds: 3.2, dark, horizon: 0, dna: 0, lift: 0 });
        return;
      }

      const from = shapes[currentShape];
      const to = shapes[(currentShape + 1) % shapes.length];
      const linear = Math.min(1, Math.max(0, (seconds - morphAt) / MORPH_SECONDS));
      const eased = linear * linear * (3 - 2 * linear);
      renderer?.draw({
        seconds,
        dark,
        horizon: from.horizon + (to.horizon - from.horizon) * eased,
        dna: from.dna + (to.dna - from.dna) * eased,
        lift,
      });
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }

    function syncAnimation() {
      const active = visible && !document.hidden && !reducedMotion.matches && !manuallyPaused && !contextLost;
      if (!active) stop();
      else if (!frame) frame = requestAnimationFrame(tick);
    }

    function tick(now: number) {
      const elapsed = now - lastTime;
      if (!lastTime || elapsed >= FRAME_INTERVAL_MS) {
        if (lastTime) {
          const step = Math.min(elapsed / 1_000, 0.1);
          seconds += step;
          lift += (targetLift - lift) * (1 - Math.exp(-step * 8));
          if (seconds >= morphAt + MORPH_SECONDS) {
            currentShape = (currentShape + 1) % shapes.length;
            morphAt = seconds + 7 + Math.random() * 5;
          }
        }
        lastTime = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }

    function syncTheme() {
      dark = getComputedStyle(root).colorScheme === "dark";
      paint();
    }

    function syncMotion() {
      setControllable(showPlaybackControl && !reducedMotion.matches && !contextLost);
      paint();
      syncAnimation();
    }

    function followPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const y = Math.min(1, Math.max(0, event.clientY / window.innerHeight));
      targetLift = (0.5 - y) * 0.3;
    }

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height || contextLost) return;
      renderer.resize(width, height);
      measured = true;
      paint();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    const theme = new MutationObserver(syncTheme);

    function loseContext() {
      contextLost = true;
      setControllable(false);
      stop();
    }

    toggleRef.current = () => {
      manuallyPaused = !manuallyPaused;
      setPaused(manuallyPaused);
      syncAnimation();
    };

    resize.observe(canvas);
    intersection.observe(canvas);
    theme.observe(root, { attributes: true, attributeFilter: ["data-site-theme"] });
    document.addEventListener("visibilitychange", syncAnimation);
    canvas.addEventListener("webglcontextlost", loseContext);
    window.addEventListener("pointermove", followPointer, { passive: true });
    reducedMotion.addEventListener("change", syncMotion);
    colorPreference.addEventListener("change", syncTheme);
    syncTheme();
    syncMotion();

    return () => {
      stop();
      toggleRef.current = null;
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", syncAnimation);
      canvas.removeEventListener("webglcontextlost", loseContext);
      window.removeEventListener("pointermove", followPointer);
      reducedMotion.removeEventListener("change", syncMotion);
      colorPreference.removeEventListener("change", syncTheme);
      renderer.dispose();
    };
  }, [showPlaybackControl]);

  const Icon = paused ? Play : Pause;

  return (
    <>
      <canvas className={styles.canvas} ref={canvasRef} aria-hidden="true" />
      {controllable && (
        <button
          className={styles.toggle}
          type="button"
          aria-label={`${paused ? "Play" : "Pause"} hero animation`}
          onClick={() => toggleRef.current?.()}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
