/**
 * Draws public/images/og-default.png, the picture shown when a link to the
 * site is shared: the name over the home page's futures drawing, made with the
 * same maths. Run `bun run generate-og-default` after changing either.
 */
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { toCss } from "../app/components/futures/color";
import { heading, heightAt, makeLines, type Line, type Place } from "../app/components/futures/model";

const ROOT = join(import.meta.dir, "..");
const [WIDTH, HEIGHT] = [1200, 630];
const [GROUND, INK, INK_SOFT] = ["#f4f2fb", "#16122b", "#4a4560"];
const MARGIN = 76;

/** Like the opening of the home page: 3 of 88 futures rise */
const place: Place = {
  width: WIDTH,
  now: { x: 350, y: 462 },
  floor: HEIGHT - 34,
  ceiling: 96,
  hold: 0,
};
const lines = makeLines(88, 3, 11);

function path(line: Line): string {
  const span = WIDTH - place.now.x + 20;
  const points = Array.from({ length: 85 }, (_, i) => {
    const t = i / 84;
    return `${(place.now.x + span * t).toFixed(1)} ${heightAt(line, t, 0, place).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

const rises = (line: Line) => heading(line, 0) === 1;

function drawing(): string {
  const falling = lines.filter((line) => !rises(line));
  const gradients = falling.map(
    (line, i) => `
    <linearGradient id="f${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${place.now.y}" x2="0" y2="${place.floor}">
      <stop offset="0" stop-color="${toCss(line.color)}"/><stop offset="0.85" stop-color="hsl(250, 5%, 42%)"/>
    </linearGradient>`,
  );
  return `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg" fill="none">
    <defs>${gradients.join("")}</defs>
    ${falling.map((line, i) => `<path d="${path(line)}" stroke="url(#f${i})" stroke-width="${line.width}" opacity="0.5"/>`).join("")}
    ${lines.filter(rises).map((line) => `<path d="${path(line)}" stroke="${toCss(line.color)}" stroke-width="${line.width * 2.4}"/>`).join("")}
    <path d="M0 ${place.now.y}H${place.now.x + 1}" stroke="hsl(246, 90%, 63%)" stroke-width="3.4"/>
  </svg>`;
}

/** Source Serif 4 at one size and weight, as a file the text renderer reads */
async function downloadSerif(folder: string): Promise<string> {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@60,600",
  ).then((response) => response.text());
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
  if (!url) throw new Error("Google Fonts returned no .ttf for Source Serif 4");
  const file = join(folder, "source-serif.ttf");
  await writeFile(file, await fetch(url).then((response) => response.bytes()));
  return file;
}

const folder = await mkdtemp(join(tmpdir(), "og-default-"));
try {
  const fontfile = await downloadSerif(folder);
  /** At 72 dpi, a point is a pixel */
  const text = (words: string, size: number, color: string) =>
    sharp({
      text: {
        text: `<span foreground="${color}">${words}</span>`,
        font: `Source Serif 4 60pt SemiBold ${size}`,
        fontfile,
        dpi: 72,
        rgba: true,
      },
    })
      .png()
      .toBuffer();

  const [logo, name, title, titleEnd, subtitle] = await Promise.all([
    sharp(join(ROOT, "public/jacarandashield.png")).resize({ height: 72 }).png().toBuffer(),
    text("BAISH", 36, INK),
    text("Buenos Aires", 92, INK),
    text("AI Safety Hub", 92, INK),
    text("Research, education, and community for AI safety", 28, INK_SOFT),
  ]);
  const output = join(ROOT, "public/images/og-default.png");
  await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: GROUND } })
    .composite([
      { input: Buffer.from(drawing()) },
      { input: logo, left: MARGIN, top: 56 },
      { input: name, left: MARGIN + 80, top: 80 },
      { input: title, left: MARGIN, top: 162 },
      { input: titleEnd, left: MARGIN, top: 252 },
      { input: subtitle, left: MARGIN, top: 358 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(output);
  console.warn(`Wrote ${output}`);
} finally {
  await rm(folder, { recursive: true });
}
