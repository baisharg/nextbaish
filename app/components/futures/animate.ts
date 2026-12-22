import { isTurning, makeLines, turnLine, type Line, type Place } from "./model";
import { createPainter, type Painter } from "./paint";
import { SCENES, type Box, type SceneName } from "./scenes";

/** Settled lines sway a few pixels a second: 12 frames a second look smooth */
const SWAY_FRAME_MS = 1000 / 12;
/** A line that turns by itself takes its time; one the visitor lifted does not */
const TURN_FRAME_MS = 1000 / 30;
/** Now and then one future changes direction by itself */
const FLIP_EVERY_MS = 4200;
/** After a visitor lifts some lines, leave the drawing alone for a while */
const QUIET_AFTER_LIFT_MS = 9000;
const DEFAULT_LIFT = 2;

function boxOf(element: Element, section: DOMRect): Box {
  const rect = element.getBoundingClientRect();
  const top = rect.top - section.top;
  const bottom = rect.bottom - section.top;
  return { top, bottom, right: rect.right - section.left, middle: (top + bottom) / 2 };
}

const samePlace = (a: Place, b: Place) =>
  a.width === b.width &&
  a.now.x === b.now.x &&
  a.now.y === b.now.y &&
  a.floor === b.floor &&
  a.ceiling === b.ceiling &&
  a.hold === b.hold;

const pickSettled = (lines: Line[], to: 0 | 1, ms: number): Line | undefined => {
  const settled = lines.filter((l) => l.turn.to === to && !isTurning(l, ms - 900));
  return settled[Math.floor(Math.random() * settled.length)];
};

/**
 * Runs a scene on two stacked canvases that fill `section`, and returns the
 * function that stops it. The section marks its elements with data attributes:
 *
 * - `data-futures-now` (required): the button the past runs into
 * - `data-futures-clear`: text next to it that falling lines must not cross
 * - `data-futures-lift`: hovering or focusing it turns falling lines upwards,
 *   2 or as many as the attribute says
 *
 * With `still` it draws one frame and never moves.
 */
export function runFutures(
  section: HTMLElement,
  [settledCanvas, turningCanvas]: [HTMLCanvasElement, HTMLCanvasElement],
  sceneName: SceneName,
  { still }: { still: boolean },
): () => void {
  const now = section.querySelector("[data-futures-now]");
  if (!now) return () => {};

  const scene = SCENES[sceneName];
  const lines = makeLines(scene.count, scene.rising, scene.seed);
  const cleanup = new AbortController();
  let painter: Painter | null = null;
  let place: Place | null = null;
  let turning: Line[] = [];
  let frame = 0;
  let lastSway = 0;
  let lastTurn = 0;
  let liftedUntil = 0;
  let nextFlip = performance.now() + 2500;

  /** Draws what changed: the turning lines, and the rest when it is time */
  const draw = (ms: number, everything = false) => {
    const next = lines.filter((line) => isTurning(line, ms));
    const changed =
      next.length !== turning.length || next.some((line, i) => line !== turning[i]);
    if (everything || changed || ms - lastSway >= SWAY_FRAME_MS) {
      painter?.settled(lines.filter((line) => !next.includes(line)), ms);
      lastSway = ms;
    }
    // Half a frame of slack, so a 60 Hz screen draws every other frame
    const turnDue = ms < liftedUntil || ms - lastTurn >= TURN_FRAME_MS - 8;
    if (everything || changed || (next.length > 0 && turnDue)) {
      painter?.turning(next, ms);
      lastTurn = ms;
    }
    turning = next;
  };

  /** Measures the section, and starts the drawing over if anything moved */
  const fit = () => {
    const rect = section.getBoundingClientRect();
    const clear = section.querySelector("[data-futures-clear]");
    const measured = scene.place(
      { width: Math.round(rect.width), height: Math.round(rect.height) },
      boxOf(now, rect),
      clear ? boxOf(clear, rect) : undefined,
    );
    // Loading a page asks for this several times, mostly for nothing
    if (place && samePlace(place, measured)) return;
    place = measured;
    painter = createPainter(settledCanvas, turningCanvas, place);
    draw(performance.now(), true);
  };

  /** Turns one line round, keeping about as many rising as the scene has */
  const flipOne = (ms: number) => {
    const up = lines.filter((l) => l.turn.to === 1).length;
    const from =
      up > scene.rising ? 1 : up < scene.rising ? 0 : Math.random() < 0.5 ? 1 : 0;
    const line = pickSettled(lines, from, ms);
    if (line && !(from === 1 && up <= 1)) {
      turnLine(line, from === 1 ? 0 : 1, ms, 6500 + 4000 * line.settle);
    }
  };

  const lift = (count: number) => {
    const ms = performance.now();
    for (let i = 0; i < count; i++) {
      const line = pickSettled(lines, 0, ms);
      if (line) turnLine(line, 1, ms, 2600 + 900 * line.settle);
    }
    liftedUntil = ms + 3500;
    nextFlip = ms + QUIET_AFTER_LIFT_MS;
  };

  const tick = (ms: number) => {
    frame = requestAnimationFrame(tick);
    if (ms > nextFlip) {
      nextFlip = ms + FLIP_EVERY_MS;
      flipOne(ms);
    }
    draw(ms);
  };

  // Refit when the section or anything in it changes size: with a minimum
  // height, its text can reflow while the section stays the same
  const resized = new ResizeObserver(fit);
  for (const element of [section, ...section.children]) resized.observe(element);
  document.fonts.addEventListener("loadingdone", fit, { signal: cleanup.signal });

  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
  });
  visible.observe(section);

  if (!still) {
    for (const element of section.querySelectorAll<HTMLElement>("[data-futures-lift]")) {
      const onEnter = () => lift(Number(element.dataset.futuresLift) || DEFAULT_LIFT);
      element.addEventListener("pointerenter", onEnter, { signal: cleanup.signal });
      element.addEventListener("focusin", onEnter, { signal: cleanup.signal });
    }
  }

  return () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    visible.disconnect();
    cleanup.abort();
  };
}
