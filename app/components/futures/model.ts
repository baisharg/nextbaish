import { PALETTE, pickColor, seededRandom, shiftColor, type HSL } from "./color";

/**
 * The futures drawing as numbers: no canvas, no DOM, no clock.
 *
 * Time runs left to right. The past is one line that ends at "now"; from
 * there many possible futures leave. The one rule of the drawing is that a
 * line's direction and colour always say which future it is: falling lines
 * flatten out and go grey, rising ones stay open and bright.
 */

/** One possible future. The traits are fixed; `turn` is where it is heading. */
export type Line = {
  color: HSL;
  /** 0 to 1: where on the floor it comes to rest, and small timing offsets */
  settle: number;
  /** 0 to 1: the order in which lines are chosen to rise */
  rank: number;
  /** How long it stays with the others after now, as a share of the width */
  lag: number;
  /** Rising: how far up it gets, and how late it bends upwards */
  rise: number;
  bend: number;
  /** Falling: the share of the way across at which it has landed */
  land: number;
  /** Sway */
  frequency: number;
  phase: number;
  amplitude: number;
  speed: number;
  width: number;
  /** Heading: 0 is falling, 1 is rising. Moves `from` → `to` over `duration`. */
  turn: { from: number; to: 0 | 1; startedAt: number; duration: number };
};

/** Where the drawing sits, in pixels from the section's top left corner */
export type Place = {
  width: number;
  /** The end of the past: every future starts here */
  now: { x: number; y: number };
  /** Where falling lines come to rest */
  floor: number;
  /** The highest a rising line can reach */
  ceiling: number;
  /** Falling lines stay level this far past now, to clear text under it */
  hold: number;
};

const SETTLED = -1e9;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => x * x * (3 - 2 * x);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * `count` futures of which `rising` rise. The same seed always gives the same
 * drawing, so the order of the random draws below is part of the design.
 */
export function makeLines(count: number, rising: number, seed: number): Line[] {
  const random = seededRandom(seed);
  const between = (min: number, max: number) => min + random() * (max - min);

  const lines = Array.from({ length: count }, (): Line => ({
    color: pickColor(random),
    settle: random(),
    rank: random(),
    lag: Math.pow(random(), 1.6) * 0.3,
    rise: between(0.5, 1),
    bend: between(1.4, 2.4),
    land: between(0.36, 0.98),
    frequency: between(5.5, 9.2),
    phase: between(0, 2 * Math.PI),
    amplitude: between(0.02, 0.06),
    speed: between(0.12, 0.3),
    width: between(0.8, 1.4),
    turn: { from: 0, to: 0, startedAt: SETTLED, duration: 1 },
  }));

  [...lines]
    .sort((a, b) => a.rank - b.rank)
    .slice(0, rising)
    .forEach((line, i) => {
      line.turn = { ...line.turn, from: 1, to: 1 };
      // So few rise that a random draw can make them all one hue: take turns
      line.color = shiftColor(PALETTE[i % PALETTE.length], {
        h: (line.settle - 0.5) * 18,
        l: (line.rank - 0.5) * 8,
      });
    });
  return lines;
}

/** How far a line has turned at `ms`: 0 is falling, 1 is rising */
export function heading({ turn }: Line, ms: number): number {
  const t = clamp01((ms - turn.startedAt) / turn.duration);
  return lerp(turn.from, turn.to, easeInOut(t));
}

export function turnLine(line: Line, to: 0 | 1, ms: number, duration: number) {
  line.turn = { from: heading(line, ms), to, startedAt: ms, duration };
}

export const isTurning = ({ turn }: Line, ms: number) =>
  ms < turn.startedAt + turn.duration;

/**
 * The line's height at `t`, the share of the way from now (0) to the right
 * edge (1).
 */
export function heightAt(line: Line, t: number, ms: number, place: Place): number {
  const { now, floor, ceiling, hold, width } = place;
  const reach = floor - ceiling;
  const u = heading(line, ms);

  const p = clamp01((t - line.lag) / (1 - line.lag));
  const drift = line.phase + (ms / 1000) * line.speed;
  const sway =
    (Math.sin(p * line.frequency + drift) - Math.sin(drift) * (1 - p)) *
    line.amplitude *
    reach *
    0.5 *
    Math.min(1, p * 3);

  const held = hold / Math.max(1, width - now.x);
  const fall = clamp01((t - held - line.lag * (1 - held)) / ((1 - held) * (1 - line.lag)));
  const landed = Math.pow(smooth(clamp01(fall / line.land)), 1.25);
  const rest = floor - 2 - line.settle * Math.min(26, reach * 0.05);
  const falling = now.y + (rest - now.y) * landed + sway * (1 - landed);

  const rising =
    now.y - (now.y - ceiling) * line.rise * Math.pow(p, line.bend) - sway * 0.7;

  return lerp(falling, rising, u);
}
