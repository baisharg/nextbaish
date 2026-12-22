import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { ActivitiesEventsJsonLd } from "../components/json-ld";
import en from "../[locale]/dictionaries/en.json";
import es from "../[locale]/dictionaries/es.json";
import sitemap from "../sitemap";
import { EITAN_BOOKING_URL } from "../constants/links";
import { SEO_CONTENT } from "../utils/seo";
import {
  COURSE_OPPORTUNITY_IDS,
  getCourseOpportunities,
  getCourseOpportunity,
  resolveApplyUrl,
} from "./course-opportunities";

type JsonLdEventElement = { props: { name: string } };

function activityEventNames(locale: "en" | "es"): string[] {
  const element = ActivitiesEventsJsonLd({ locale });
  const children = element.props.children as
    | JsonLdEventElement
    | JsonLdEventElement[];

  return (Array.isArray(children) ? children : [children]).map(
    (child) => child.props.name,
  );
}

describe("BAISH course opportunities", () => {
  test("exposes the four current public BAISH courses in display order", async () => {
    const opportunities = await getCourseOpportunities();

    expect(opportunities.map((opportunity) => opportunity.id)).toEqual([
      "technical-ai-safety-course",
      "technical-ai-safety-project",
      "frontier-ai-governance",
      "agi-strategy",
    ] satisfies typeof COURSE_OPPORTUNITY_IDS);
    expect(opportunities).toHaveLength(4);
  });

  test("uses ASTN apply URLs as primary links and BlueDot URLs as learn-more links", async () => {
    const opportunities = await getCourseOpportunities();

    expect(opportunities).toEqual([
      expect.objectContaining({
        id: "technical-ai-safety-course",
        status: "eoi_open",
        eoiUrl:
          "https://safetytalent.org/org/baish/apply/ps71k4skpvx68ssb7c4shzxc2n82b6gj",
        learnMoreUrl: "https://bluedot.org/courses/technical-ai-safety",
      }),
      expect.objectContaining({
        id: "technical-ai-safety-project",
        status: "eoi_open",
        eoiUrl:
          "https://safetytalent.org/org/baish/apply/ps716an39tgr4jtz1zd7c11vq982vn0m",
        learnMoreUrl: "https://bluedot.org/courses/technical-ai-safety-project",
      }),
      expect.objectContaining({
        id: "frontier-ai-governance",
        status: "eoi_open",
        eoiUrl:
          "https://safetytalent.org/org/baish/apply/ps76n04hgsqav7j6xb9d25c7qh8cm0s6",
        learnMoreUrl: "https://bluedot.org/courses/ai-governance",
      }),
      expect.objectContaining({
        id: "agi-strategy",
        status: "eoi_open",
        eoiUrl:
          "https://safetytalent.org/org/baish/apply/ps74jgrt3kawb0z4xzwev64j4d8ec7q1",
        learnMoreUrl: "https://bluedot.org/courses/agi-strategy",
      }),
    ]);
  });

  test("always links the EOI, whose ASTN redirect serves any open application", async () => {
    const opportunities = await getCourseOpportunities();

    for (const opportunity of opportunities) {
      expect(resolveApplyUrl(opportunity)).toBe(opportunity.eoiUrl);
      expect(
        resolveApplyUrl({ ...opportunity, status: "applications_open" }),
      ).toBe(opportunity.eoiUrl);
    }
  });

  test("finds one course by its id", async () => {
    for (const id of COURSE_OPPORTUNITY_IDS) {
      expect((await getCourseOpportunity(id)).id).toBe(id);
    }
  });

  test("keeps dictionaries, SEO, structured data, and sitemap aligned to current courses", () => {
    for (const { courses, activities } of [en, es]) {
      expect(Object.keys(courses.items)).toEqual([...COURSE_OPPORTUNITY_IDS]);
      expect(activities.fundamentals.title).toBe(
        courses.items["technical-ai-safety-course"].title,
      );
      expect(activities.workshop.title).toBe(
        courses.items["technical-ai-safety-project"].title,
      );
    }

    expect(SEO_CONTENT.activities.en.description).toContain(
      "Technical AI Safety Course",
    );
    expect(SEO_CONTENT.activities.en.description).toContain(
      "Technical AI Safety Project",
    );
    expect(SEO_CONTENT.activities.en.description).toContain(
      "Frontier AI Governance",
    );
    expect(SEO_CONTENT["activities/workshop"].en.title).toBe(
      "Technical AI Safety Project",
    );

    expect(activityEventNames("en")).toEqual([
      "Technical AI Safety Course",
      "Technical AI Safety Project",
      "Frontier AI Governance",
    ]);
    expect(activityEventNames("es")).toEqual([
      "Technical AI Safety Course",
      "Technical AI Safety Project",
      "Frontier AI Governance",
    ]);

    const programPages = sitemap().filter(
      (entry) =>
        entry.url.endsWith("/activities") ||
        entry.url.endsWith("/activities/fundamentals") ||
        entry.url.endsWith("/activities/workshop"),
    );
    expect(programPages).toHaveLength(6);
    for (const entry of programPages) {
      const lastModified = (entry.lastModified as Date).toISOString();

      expect(lastModified.startsWith("2026-06-03")).toBe(true);
    }
  });

  test("offers only Eitan's scheduling link on the about page", () => {
    const aboutPage = readFileSync(
      new URL("../[locale]/about/page.tsx", import.meta.url),
      "utf8",
    );

    expect(EITAN_BOOKING_URL).toBe("https://calendly.com/eitusprejer");
    expect(aboutPage).toContain("href={EITAN_BOOKING_URL}");
    expect(aboutPage).not.toContain("calendly.com");
    expect(aboutPage).not.toContain("https://lvca.dev/meet");
  });
});
