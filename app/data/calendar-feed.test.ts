import { describe, expect, test } from "bun:test";
import { parseCalendarFeed } from "./calendar-feed";

const feed = (...lines: string[]) =>
  ["BEGIN:VCALENDAR", "X-WR-CALNAME:BAISH", "BEGIN:VEVENT", ...lines, "END:VEVENT", "END:VCALENDAR"].join("\r\n");

describe("parseCalendarFeed", () => {
  test("reads an event as Luma writes it", () => {
    const [event] = parseCalendarFeed(
      feed(
        "DTSTART:20261114T190000Z",
        "DTEND:20261114T230000Z",
        'ORGANIZER;CN="Host: BAISH":MAILTO:calendar-invite@lu.ma',
        "UID:evt-1@events.lu.ma",
        "SUMMARY:Talks\\, food\\; and a demo",
        "DESCRIPTION:Get up-to-date information at: https://luma.com/abc\\n\\nAd",
        " dress:\\nSomewhere",
        "LOCATION:0 + infinito\\, Belgrano",
        "STATUS:TENTATIVE",
      ),
    );
    expect(event).toEqual({
      uid: "evt-1@events.lu.ma",
      name: "Talks, food; and a demo",
      startAt: "2026-11-14T19:00:00Z",
      endAt: "2026-11-14T23:00:00Z",
      allDay: false,
      description: "Get up-to-date information at: https://luma.com/abc\n\nAddress:\nSomewhere",
      location: "0 + infinito, Belgrano",
      cancelled: false,
    });
  });

  test("keeps all-day events as dates", () => {
    const [event] = parseCalendarFeed(
      feed("DTSTART;VALUE=DATE:20260619", "DTEND;VALUE=DATE:20260622", "UID:a", "SUMMARY:Hackathon"),
    );
    expect(event).toMatchObject({ allDay: true, startAt: "2026-06-19", endAt: "2026-06-22", location: null });
  });

  test("marks cancelled events and skips ones without a usable date", () => {
    expect(
      parseCalendarFeed(feed("DTSTART:20260101T000000Z", "UID:a", "SUMMARY:Off", "STATUS:CANCELLED"))[0].cancelled,
    ).toBe(true);
    expect(parseCalendarFeed(feed("DTSTART:soon", "UID:a", "SUMMARY:Never"))).toEqual([]);
    expect(parseCalendarFeed("")).toEqual([]);
  });
});
