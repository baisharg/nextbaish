import { describe, expect, test } from "bun:test";
import { SEGMENTS, THREAD_COUNT } from "../utils/thread-utils";
import { generateThreads } from "./generate-threads";

describe("animation worker thread generation", () => {
  test("independent canvases reproduce the same paths without sharing state", () => {
    const first = generateThreads(THREAD_COUNT);
    const second = generateThreads(THREAD_COUNT);
    expect(first).toEqual(second);
    expect(first[0].profile.up).not.toBe(second[0].profile.up);
    // Reference values from the original generator guard the seeded draw order.
    expect(first[0].weight).toBeCloseTo(0.99143512, 7);
    expect(first[0].profile.down.at(-1)).toBeCloseTo(0.87909645, 7);
    expect(first[0].duration).toBeCloseTo(10073.72266, 4);
  });

  test("all sizes have a rising thread and complete point pairs", () => {
    for (const count of [1, 8, 35, 58, 80, 112]) {
      const threads = generateThreads(count);
      expect(threads).toHaveLength(count);
      expect(threads.some((t) => t.direction === "up")).toBe(true);
      expect(threads.every(({ profile }) =>
        profile.up.length === SEGMENTS * 2 && profile.down.length === SEGMENTS * 2
      )).toBe(true);
    }
  });
});
