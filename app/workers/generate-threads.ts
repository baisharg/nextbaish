import {
  type Direction,
  GOLDEN_RATIO_SEED,
  chooseColor,
  createPathProfile,
  createSeededRandom,
  directionDurationSeeded,
  randomInRangeWith,
  clamp,
  getUpFraction,
} from "../utils/thread-utils";

// The animation worker creates its profiles locally. Keep the sequence of
// seeded draws stable so equal counts reproduce the same paths on remount.
export type SeededThread = ReturnType<typeof generateThread>;

const generateThread = (
  id: number,
  totalThreads: number,
  upFraction: number,
) => {
  const rng = createSeededRandom(GOLDEN_RATIO_SEED ^ (id + 1));
  const profile = createPathProfile(id, rng, totalThreads);
  const direction: Direction = rng() < upFraction ? "up" : "down";

  return {
    id,
    color: chooseColor(rng),
    weight: randomInRangeWith(rng, 0.8, 1.4),
    opacity: clamp(0.52 + id / (totalThreads * 3.5), 0.56, 0.82),
    direction,
    profile,
    swayPhase: randomInRangeWith(rng, 0, Math.PI * 2),
    driftPhase: randomInRangeWith(rng, 0, Math.PI * 2),
    swayFreq: randomInRangeWith(rng, 0.0008, 0.0015),
    driftFreq: randomInRangeWith(rng, 0.0006, 0.0012),
    swayAmp: randomInRangeWith(rng, 0.00375, 0.00875),
    driftAmp: randomInRangeWith(rng, 0.003, 0.007),
    duration: directionDurationSeeded(direction, rng),
  };
};

export function generateThreads(count: number): SeededThread[] {
  const total = Math.max(1, Math.round(count));
  const upFraction = getUpFraction(total);
  const threads = Array.from({ length: total }, (_, id) =>
    generateThread(id, total, upFraction),
  );
  if (!threads.some((t) => t.direction === "up")) threads[0].direction = "up";
  return threads;
}
