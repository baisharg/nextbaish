import "server-only";
import { parseCalendarFeed, type FeedEvent } from "./calendar-feed";

/**
 * Public events from the BAISH Luma calendar, for server components.
 *
 * With LUMA_API_KEY set (Luma Plus; a calendar-scoped key) this uses the
 * official API at public-api.luma.com. Without it, it reads the calendar's
 * public feed, the one people subscribe to from Google Calendar. The feed has
 * no covers and doesn't say how many spots are left.
 *
 * Results are cached for REVALIDATE_SECONDS. Any failure returns an empty
 * list, so a missing key or a Luma outage never breaks a build or a page.
 */

export const LUMA_CALENDAR_ID = "cal-0oFAsTn5vpwcAwb";
const FEED_PATH = `api.lu.ma/ics/get?entity=calendar&id=${LUMA_CALENDAR_ID}`;
/** Adds every event to the visitor's Google Calendar, kept in sync */
export const LUMA_GOOGLE_CALENDAR_URL =
  "https://www.google.com/calendar/render?cid=" +
  encodeURIComponent(`http://${FEED_PATH}`);

const REVALIDATE_SECONDS = 600;

export type LumaEvent = {
  id: string;
  name: string;
  url: string;
  startAt: string;
  endAt: string;
  /** Whole days, from `startAt` up to but not including `endAt` */
  allDay: boolean;
  /** IANA zone the event happens in; dates are shown in it */
  timezone: string;
  coverUrl: string | null;
  online: boolean;
  /** Venue name, only when Luma shows the address to everyone */
  venue: string | null;
  city: string | null;
  registrationOpen: boolean;
  /** Null when the event has no capacity limit */
  spotsRemaining: number | null;
};

type Address = {
  address?: string;
  city?: string;
  full_address?: string;
  description?: string;
} | null;

/** An event as the official API returns it */
type RawEvent = {
  id?: string;
  api_id?: string;
  name: string;
  url: string;
  start_at: string;
  end_at: string;
  timezone: string;
  cover_url?: string | null;
  visibility?: string;
  location_type?: string;
  location_visibility?: string;
  geo_address_json?: Address;
  geo_address_info?: Address;
  geo_address_visibility?: string;
  registration_open?: boolean;
  spots_remaining?: number | null;
};

const fromApiEvent = (raw: RawEvent): LumaEvent => {
  const address = raw.geo_address_json ?? raw.geo_address_info ?? null;
  const addressPublic =
    (raw.location_visibility ?? raw.geo_address_visibility ?? "public") ===
    "public";
  return {
    id: raw.id ?? raw.api_id ?? raw.url,
    name: raw.name,
    url: raw.url.startsWith("http") ? raw.url : `https://luma.com/${raw.url}`,
    startAt: raw.start_at,
    endAt: raw.end_at,
    allDay: false,
    timezone: raw.timezone,
    coverUrl: raw.cover_url ?? null,
    online: raw.location_type !== undefined && raw.location_type !== "offline",
    venue: addressPublic ? (address?.address ?? null) : null,
    city: address?.city ?? null,
    registrationOpen: raw.registration_open ?? true,
    spotsRemaining: raw.spots_remaining ?? null,
  };
};

async function fromOfficialApi(
  key: string,
  period: "future" | "past",
  limit: number,
): Promise<LumaEvent[]> {
  const now = new Date().toISOString();
  const params = new URLSearchParams({
    sort_column: "start_at",
    sort_direction: period === "future" ? "asc" : "desc",
    // Private events can be listed on the calendar too; over-fetch and
    // keep only public ones
    pagination_limit: String(limit * 3),
    [period === "future" ? "after" : "before"]: now,
  });
  const res = await fetch(
    `https://public-api.luma.com/v1/calendars/events/list?${params}`,
    {
      headers: { "x-luma-api-key": key },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["luma"] },
    },
  );
  if (!res.ok) throw new Error(`Luma API ${res.status}`);
  const data = (await res.json()) as { entries: RawEvent[] };
  return data.entries
    .filter((event) => event.visibility === "public")
    .slice(0, limit)
    .map(fromApiEvent);
}

/** The feed gives times in UTC and no zone; every BAISH event is in Argentina */
const ARGENTINA = "America/Argentina/Buenos_Aires";
/** All-day events are dates: read them as days in Argentina (UTC-3) */
const instant = (iso: string) => (iso.includes("T") ? iso : `${iso}T00:00:00-03:00`);

const fromFeedEvent = (event: FeedEvent): LumaEvent => ({
  id: event.uid,
  name: event.name,
  url:
    event.description.match(/https:\/\/(?:luma\.com|lu\.ma)\/\S+/)?.[0] ??
    `https://luma.com/event/${event.uid.split("@")[0]}`,
  startAt: instant(event.startAt),
  endAt: instant(event.endAt),
  allDay: event.allDay,
  timezone: ARGENTINA,
  coverUrl: null,
  online: false,
  // When the address is only for guests, the feed gives the event's link
  venue: event.location?.startsWith("http")
    ? null
    : (event.location?.split(",")[0] ?? null),
  city: null,
  registrationOpen: true,
  spotsRemaining: null,
});

async function fromFeed(period: "future" | "past", limit: number): Promise<LumaEvent[]> {
  const res = await fetch(`https://${FEED_PATH}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["luma"] },
  });
  if (!res.ok) throw new Error(`Luma feed ${res.status}`);

  const now = Date.now();
  const start = (event: LumaEvent) => Date.parse(event.startAt);
  const events = parseCalendarFeed(await res.text())
    .filter((event) => !event.cancelled)
    .map(fromFeedEvent)
    .sort((a, b) => start(a) - start(b));
  return period === "future"
    ? events.filter((event) => Date.parse(event.endAt) > now).slice(0, limit)
    : events
        .filter((event) => Date.parse(event.endAt) <= now)
        .slice(-limit)
        .reverse();
}

async function listEvents(
  period: "future" | "past",
  limit: number,
): Promise<LumaEvent[]> {
  try {
    const key = process.env.LUMA_API_KEY;
    return key
      ? await fromOfficialApi(key, period, limit)
      : await fromFeed(period, limit);
  } catch (error) {
    console.error("[luma] Could not load events:", error);
    return [];
  }
}

/** Upcoming public events, soonest first */
export const getUpcomingEvents = (limit = 6) => listEvents("future", limit);

/** Past public events, most recent first */
export const getPastEvents = (limit = 3) => listEvents("past", limit);
