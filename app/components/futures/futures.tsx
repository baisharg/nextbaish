"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/app/hooks/use-prefers-reduced-motion";
import { runFutures } from "./animate";
import type { SceneName } from "./scenes";
import styles from "./futures.module.css";

/**
 * The drawing of possible futures, behind the content of the section it is
 * placed in. The section needs `position: relative` and a button marked
 * `data-futures-now` for the past to run into; animate.ts lists the marks.
 */
export function Futures({ scene }: { scene: SceneName }) {
  const settledRef = useRef<HTMLCanvasElement>(null);
  const turningRef = useRef<HTMLCanvasElement>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    const [settled, turning] = [settledRef.current, turningRef.current];
    const section = settled?.parentElement;
    if (!settled || !turning || !section) return;
    return runFutures(section, [settled, turning], scene, { still });
  }, [scene, still]);

  return (
    <>
      <canvas ref={settledRef} className={styles.canvas} aria-hidden="true" />
      <canvas ref={turningRef} className={styles.canvas} aria-hidden="true" />
    </>
  );
}
