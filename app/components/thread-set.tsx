"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  createThreadChannel,
  registerChannel,
  type CanvasBox,
} from "../utils/thread-director";
import type { SceneId } from "../utils/thread-scenes";
import { setActiveStep, stepState } from "../utils/thread-steps";

/**
 * Thread count per scene, relative to the device's full count. Thin divider
 * bands read the same with far fewer threads, and every thread costs GPU
 * time on phones.
 */
const SCENE_THREAD_SCALE: Partial<Record<SceneId, number>> = {
  horizon: 0.6,
};

/**
 * The hero and title bands draw a fuller bundle on wide screens, like the
 * old background. Phones keep the normal count: their band is small and
 * GPU time is scarce.
 */
const FREE_THREAD_SCALE_WIDE = 1.4;
const threadScaleFor = (scene?: SceneId) => {
  if (!scene) return 1;
  if (scene === "free") {
    return typeof window !== "undefined" && window.innerWidth > 820
      ? FREE_THREAD_SCALE_WIDE
      : 1;
  }
  return SCENE_THREAD_SCALE[scene] ?? 1;
};

/**
 * On wide layouts the free animation spans most of its section's height
 * instead of only its box (the square beside the copy): 0 keeps the box's
 * edge, 1 reaches the section's. Phones keep the band under the copy.
 */
const FREE_FILL_TOP = 0.85;
const FREE_FILL_BOTTOM = 0.7;

const TimelineThreads = dynamic(() => import("./timeline-threads"), {
  ssr: false,
});

/**
 * One set of threads, drawn in its own canvas that fills the parent section
 * (which must be positioned) and scrolls with it like any other content. The
 * shape is laid out inside the first visible `[data-thread-box]` in the
 * section; without one it uses the whole section.
 *
 * With `steps`, the set sits in a pinned section: scroll progress through the
 * nearest `[data-thread-steps]` ancestor picks the shape, morphs between
 * shapes, and marks the active step for the copy.
 */
export function ThreadSet({
  scene,
  steps,
  bleed,
}: {
  scene?: SceneId;
  steps?: SceneId[];
  /** Extra canvas above and below the section, so threads can overhang it */
  bleed?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [channel] = useState(createThreadChannel);
  // Steps arrive as a fresh array literal each render; key the effect on
  // their contents instead.
  const stepsKey = steps?.join(",") ?? "";
  const [near, setNear] = useState(false);

  // Only spin up a canvas (worker, GPU context) once the section is close.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => registerChannel(channel), [channel]);

  useEffect(() => {
    const el = ref.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    const stepIds = stepsKey ? (stepsKey.split(",") as SceneId[]) : [];
    const stepped = stepIds.length
      ? section.closest<HTMLElement>("[data-thread-steps]")
      : null;

    // Relative to this set's own area, which scrolls with the box, so the
    // result does not depend on when it is measured.
    const boxOf = (): CanvasBox => {
      const area = el.getBoundingClientRect();
      const w = area.width || 1;
      const h = area.height || 1;
      const rel = (r: DOMRect): CanvasBox => [
        (r.left - area.left) / w,
        (r.top - area.top) / h,
        (r.right - area.left) / w,
        (r.bottom - area.top) / h,
      ];
      for (const box of section.querySelectorAll<HTMLElement>(
        "[data-thread-box]",
      )) {
        const r = box.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const b = rel(r);
          if (scene === "free" && box.classList.contains("lab-box-wide")) {
            b[1] -= b[1] * FREE_FILL_TOP;
            b[3] += (1 - b[3]) * FREE_FILL_BOTTOM;
          }
          return b;
        }
      }
      return rel(section.getBoundingClientRect());
    };

    // Scrolling moves the canvas and its box together. Only the weights
    // change, and they stay constant while a step is held or off screen.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box: CanvasBox;
    let lastIndex = -1;
    let lastMorph = -1;
    const updateStep = () => {
      if (!stepped) return;
      const state = stepState(stepped, stepIds.length);
      const index = reducedMotion.matches ? state.active : state.index;
      const morph = reducedMotion.matches ? 0 : state.morph;
      if (index === lastIndex && morph === lastMorph) return;
      lastIndex = index;
      lastMorph = morph;
      setActiveStep(stepped, state.active);
      channel.setTargets(stepIds.map((id, i) => ({
        key: id,
        id,
        weight: i === index ? 1 - morph : i === index + 1 ? morph : 0,
        box,
      })));
    };

    const measure = () => {
      box = boxOf();
      if (stepped) {
        lastIndex = -1;
        updateStep();
      } else if (scene) {
        channel.setTargets([{ key: scene, id: scene, weight: 1, box }]);
      }
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    for (const target of section.querySelectorAll("[data-thread-box]")) {
      resize.observe(target);
    }
    window.addEventListener("resize", measure, { passive: true });
    if (stepped) {
      window.addEventListener("scroll", updateStep, { passive: true });
      reducedMotion.addEventListener("change", updateStep);
    }
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", updateStep);
      reducedMotion.removeEventListener("change", updateStep);
    };
  }, [channel, scene, stepsKey]);

  return (
    <div
      ref={ref}
      className="thread-set"
      aria-hidden="true"
      style={bleed ? ({ "--thread-bleed": bleed } as CSSProperties) : undefined}
    >
      {near && (
        <TimelineThreads
          className="absolute inset-0"
          channel={channel}
          threadScale={threadScaleFor(scene)}
        />
      )}
    </div>
  );
}
