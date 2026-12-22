import { describe, expect, test } from "bun:test";
import { PALETTE } from "./color";
import { heading, heightAt, makeLines, turnLine, type Place } from "./model";
import { SCENES } from "./scenes";

const PLACE: Place = {
  width: 1440,
  now: { x: 300, y: 600 },
  floor: 860,
  ceiling: 70,
  hold: 0,
};

const { count, rising, seed } = SCENES.opening;
const lines = makeLines(count, rising, seed);
const up = lines.filter((line) => heading(line, 0) === 1);
const down = lines.filter((line) => heading(line, 0) === 0);

describe("futures", () => {
  test("the same seed gives the same drawing", () => {
    expect(makeLines(count, rising, seed)).toEqual(lines);
    expect(makeLines(count, rising, seed + 1)).not.toEqual(lines);
  });

  test("the page opens with 3 of 88 rising and closes with 30", () => {
    expect([up.length, down.length]).toEqual([3, 85]);
    const { closing } = SCENES;
    const end = makeLines(closing.count, closing.rising, closing.seed);
    expect(end.filter((line) => heading(line, 0) === 1)).toHaveLength(30);
  });

  test("the rising lines show all three brand hues", () => {
    for (const { h } of PALETTE) {
      expect(up.some((line) => Math.abs(line.color.h - h) <= 9)).toBe(true);
    }
  });

  test("every future starts at now", () => {
    for (const line of lines) {
      expect(heightAt(line, 0, 5000, PLACE)).toBeCloseTo(PLACE.now.y, 5);
    }
  });

  test("falling lines come to rest on the floor and rising ones end above now", () => {
    for (const ms of [0, 7000, 60_000]) {
      for (const line of down) {
        const end = heightAt(line, 1, ms, PLACE);
        expect(end).toBeGreaterThan(PLACE.floor - 30);
        expect(end).toBeLessThanOrEqual(PLACE.floor);
      }
      for (const line of up) {
        expect(heightAt(line, 1, ms, PLACE)).toBeLessThan(PLACE.now.y - 150);
      }
    }
  });

  test("hold keeps falling lines level until they are past the text", () => {
    const hold = 260;
    const t = hold / (PLACE.width - PLACE.now.x);
    for (const line of down) {
      const y = heightAt(line, t * 0.98, 0, { ...PLACE, hold });
      expect(Math.abs(y - PLACE.now.y)).toBeLessThan(26);
    }
  });

  test("a turned line goes from falling to rising over its duration", () => {
    const [line] = makeLines(1, 0, seed);
    turnLine(line, 1, 1000, 2000);
    expect(heading(line, 1000)).toBe(0);
    expect(heading(line, 2000)).toBeCloseTo(0.5, 5);
    expect(heading(line, 3000)).toBe(1);
  });
});
