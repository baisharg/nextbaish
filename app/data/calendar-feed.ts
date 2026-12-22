/**
 * Reads the events out of an iCalendar (.ics) feed. It covers what Luma's feed
 * contains, not the whole format: no recurring events, no time zone blocks.
 */

export type FeedEvent = {
  uid: string;
  name: string;
  /** ISO times in UTC. An all-day event has dates ("2026-06-19") instead. */
  startAt: string;
  endAt: string;
  allDay: boolean;
  description: string;
  location: string | null;
  cancelled: boolean;
};

const unescape = (text: string) =>
  text.replace(/\\([nN,;\\])/g, (_, char: string) => (/n/i.test(char) ? "\n" : char));

/** "20260619" or "20260619T220000Z" */
function isoDate(value: string): string | null {
  const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z)?$/);
  if (!match) return null;
  const [, year, month, day, hours, minutes, seconds] = match;
  const date = `${year}-${month}-${day}`;
  return hours ? `${date}T${hours}:${minutes}:${seconds}Z` : date;
}

export function parseCalendarFeed(ics: string): FeedEvent[] {
  // A line that starts with a space continues the one before it
  const lines = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const events: FeedEvent[] = [];
  let fields: Map<string, string> | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") fields = new Map();
    else if (line === "END:VEVENT" && fields) {
      const startAt = isoDate(fields.get("DTSTART") ?? "");
      const uid = fields.get("UID");
      const name = fields.get("SUMMARY");
      if (startAt && uid && name) {
        events.push({
          uid,
          name: unescape(name),
          startAt,
          endAt: isoDate(fields.get("DTEND") ?? "") ?? startAt,
          allDay: !startAt.includes("T"),
          description: unescape(fields.get("DESCRIPTION") ?? ""),
          location: fields.has("LOCATION") ? unescape(fields.get("LOCATION")!) : null,
          cancelled: fields.get("STATUS") === "CANCELLED",
        });
      }
      fields = null;
    } else if (fields) {
      // NAME;PARAMETER=…:value
      const match = line.match(/^([A-Z-]+)(?:;[^:]*)?:(.*)$/);
      if (match) fields.set(match[1], match[2]);
    }
  }
  return events;
}
