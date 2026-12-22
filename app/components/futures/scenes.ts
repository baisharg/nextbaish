import type { Place } from "./model";

/** An element's edges, in pixels from the section's top left corner */
export type Box = { top: number; right: number; bottom: number; middle: number };

type Scene = {
  /** How many futures, and how many of them rise */
  count: number;
  rising: number;
  seed: number;
  /**
   * Fits the drawing to the section. `now` is the element the past runs into;
   * `clear` is the one falling lines must not cross, if the section marks one.
   */
  place: (section: { width: number; height: number }, now: Box, clear?: Box) => Place;
};

const isPhone = (width: number) => width < 700;

/** The line tucks under the button's rounded end */
const TUCK = 6;

/** Past, now and futures in the space below a section's text */
const belowText =
  (up: number): Scene["place"] =>
  ({ width, height }, now) => ({
    width,
    now: { x: now.right - TUCK, y: now.middle },
    floor: height - 14,
    ceiling: isPhone(width) ? now.top - 90 : now.middle - height * up,
    hold: 0,
  });

/**
 * The drawings on the site. They are the same futures with the same seed:
 * the home page opens with 3 of 88 rising and closes with 30, and the upside
 * on the Resources page sits in between.
 */
export const SCENES = {
  opening: {
    count: 88,
    rising: 3,
    seed: 11,
    place: ({ width, height }, now, clear) => ({
      width,
      now: { x: now.right - TUCK, y: now.middle },
      floor: height - (isPhone(width) ? 14 : 40),
      ceiling: isPhone(width) ? now.bottom - height * 0.2 : 70,
      hold:
        isPhone(width) || !clear ? 0 : Math.max(0, clear.right - now.right - 20),
    }),
  },
  upside: { count: 88, rising: 12, seed: 11, place: belowText(0.34) },
  closing: { count: 88, rising: 30, seed: 11, place: belowText(0.3) },
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof SCENES;
