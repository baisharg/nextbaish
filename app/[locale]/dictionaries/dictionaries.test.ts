import { expect, test } from "bun:test";
import en from "./en.json";
import es from "./es.json";

/** Every path to a string, such as "home.hero.title" or "contact.faqs.0" */
function paths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    paths(child, prefix ? `${prefix}.${key}` : key),
  );
}

test("English and Spanish have the same keys and list lengths", () => {
  expect(paths(es)).toEqual(paths(en));
});

test("no string is empty", () => {
  for (const dictionary of [en, es]) {
    expect(JSON.stringify(dictionary)).not.toContain('""');
  }
});
