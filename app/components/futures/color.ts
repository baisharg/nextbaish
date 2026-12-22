/** The brand's three hues, and the seeded random draws made from them. */

export type HSL = { h: number; s: number; l: number };

export const PALETTE: readonly HSL[] = [
  { h: 259, s: 100, l: 55 }, // purple
  { h: 233, s: 100, l: 58 }, // blue
  { h: 304, s: 100, l: 56 }, // pink
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const wrapHue = (hue: number) => ((hue % 360) + 360) % 360;

/** A number in [0, 1) on every call; the same seed gives the same sequence */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One of the three hues, slightly varied. Draws four numbers from `random`. */
export function pickColor(random: () => number): HSL {
  const base = PALETTE[Math.floor(random() * PALETTE.length)];
  const vary = (amount: number) => random() * 2 * amount - amount;
  return {
    h: wrapHue(base.h + vary(8)),
    s: clamp(base.s + vary(2), 95, 100),
    l: clamp(base.l + vary(6), 48, 65),
  };
}

export const shiftColor = (color: HSL, by: Partial<HSL>): HSL => ({
  h: wrapHue(color.h + (by.h ?? 0)),
  s: clamp(color.s + (by.s ?? 0), 0, 100),
  l: clamp(color.l + (by.l ?? 0), 0, 100),
});

export const toCss = ({ h, s, l }: HSL) =>
  `hsl(${h.toFixed(2)}, ${s.toFixed(2)}%, ${l.toFixed(2)}%)`;
