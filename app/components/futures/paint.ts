import { shiftColor, toCss } from "./color";
import { heading, heightAt, type Line, type Place } from "./model";

const NARROW = 600;

type Context = CanvasRenderingContext2D;

export type Painter = {
  /** Draws the past and every line that has settled into its direction */
  settled: (lines: Line[], ms: number) => void;
  /** Draws the lines that are changing direction, over the settled ones */
  turning: (lines: Line[], ms: number) => void;
};

/**
 * Fits a canvas to the band of the section the drawing uses, not all of it:
 * the browser copies every pixel of a canvas each time it changes. Drawing
 * still happens in section coordinates.
 */
function prepare(canvas: HTMLCanvasElement, place: Place): Context | null {
  const context = canvas.getContext("2d");
  const { top, bottom } = bandOf(place);
  const density = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(place.width * density);
  canvas.height = Math.round((bottom - top) * density);
  // Not `top`: browsers count that as the layout shifting
  canvas.style.transform = `translateY(${top}px)`;
  canvas.style.height = `${bottom - top}px`;
  context?.scale(density, density);
  context?.translate(0, -top);
  return context;
}

/** Ceiling to floor, with room for lines to sway past the ceiling */
const bandOf = ({ ceiling, floor }: Place) => ({
  top: Math.floor(ceiling - (floor - ceiling) * 0.05),
  bottom: Math.ceil(floor + 4),
});

function linear(context: Context, from: [number, number], to: [number, number], stops: [number, string][]) {
  const gradient = context.createLinearGradient(...from, ...to);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

/**
 * Fits the two canvases to `place` and returns the functions that draw them.
 *
 * Settled lines only sway, so they can be redrawn far less often than the
 * turning ones; that is why there are two canvases. Stroking with a gradient
 * costs four times a plain stroke, so falling lines are drawn plain and lose
 * their colour in one wash over all of them.
 */
export function createPainter(
  settledCanvas: HTMLCanvasElement,
  turningCanvas: HTMLCanvasElement,
  place: Place,
): Painter | null {
  const back = prepare(settledCanvas, place);
  const front = prepare(turningCanvas, place);
  if (!back || !front) return null;

  const { width, now, floor, ceiling } = place;
  const { top, bottom } = bandOf(place);
  const thickness = width < NARROW ? 0.82 : 1;
  const span = width - now.x + 20;
  const steps = Math.max(28, Math.min(84, Math.round(span / 14)));

  // Bright until just past now, grey by the time a line reaches the floor
  const wash: [number, string][] = [
    [0, "hsl(250 5% 42% / 0)"],
    [0.4, "hsl(250 5% 42% / 0.42)"],
    [0.85, "hsl(250 5% 42% / 1)"],
    [1, "hsl(250 4% 40% / 1)"],
  ];
  const washFill = linear(back, [0, now.y], [0, floor], wash);
  const past = linear(back, [0, 0], [now.x, 0], [
    [0, "hsl(233 90% 66%)"],
    [1, "hsl(259 90% 60%)"],
  ]);

  const stroke = (context: Context, line: Line, ms: number, color: string | CanvasGradient) => {
    const u = heading(line, ms);
    context.strokeStyle = color;
    context.globalAlpha = 0.46 + 0.5 * u;
    context.lineWidth = line.width * (0.95 + 1.05 * u) * thickness;
    context.beginPath();
    context.moveTo(now.x, now.y);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      context.lineTo(now.x + span * t, heightAt(line, t, ms, place));
    }
    context.stroke();
  };

  const greyOut = (context: Context) => {
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-atop"; // only where lines are
    context.fillStyle = washFill;
    context.fillRect(now.x, now.y, width - now.x, bottom - now.y);
    context.globalCompositeOperation = "source-over";
  };

  /** Rising lines drift towards the cooler end of their hue on the way up */
  const risingColor = (context: Context, { color }: Line) =>
    linear(context, [0, ceiling], [0, now.y], [
      [0, toCss(shiftColor(color, { h: -18, l: -3 }))],
      [1, toCss(color)],
    ]);

  return {
    settled(lines, ms) {
      back.clearRect(0, top, width, bottom - top);
      for (const line of lines) {
        if (line.turn.to === 0) stroke(back, line, ms, toCss(line.color));
      }
      greyOut(back);
      for (const line of lines) {
        if (line.turn.to === 1) stroke(back, line, ms, risingColor(back, line));
      }

      // The past: only one thing happened
      back.globalAlpha = 1;
      back.strokeStyle = past;
      back.lineWidth = 3;
      back.beginPath();
      back.moveTo(-4, now.y);
      back.lineTo(now.x + 2, now.y);
      back.stroke();
    },

    turning(lines, ms) {
      front.clearRect(0, top, width, bottom - top);
      for (const line of lines) stroke(front, line, ms, risingColor(front, line));
      greyOut(front);
    },
  };
}
