import Image from "next/image";
import type { Dictionary } from "@/app/[locale]/dictionaries";
import { LUMA_CALENDAR_URL } from "@/app/constants/links";
import {
  getPastEvents,
  getUpcomingEvents,
  LUMA_GOOGLE_CALENDAR_URL,
  type LumaEvent,
} from "@/app/data/luma";
import type { AppLocale } from "@/i18n.config";
import { SmartLink } from "./smart-link";

const INTL_LOCALE: Record<AppLocale, string> = { en: "en-US", es: "es-AR" };

/** From here down, a low number of free spots is worth mentioning */
const FEW_SPOTS = 20;

/** Date parts in the event's own timezone, in the page's language */
function dateParts(event: LumaEvent, locale: AppLocale) {
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      timeZone: event.timezone,
      ...options,
    }).format(new Date(date));
  const time: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };
  return {
    day: format(event.startAt, { weekday: "short", day: "numeric", month: "short" }),
    time: `${format(event.startAt, time)}–${format(event.endAt, time)}`,
    full: format(event.startAt, { day: "numeric", month: "short", year: "numeric" }),
  };
}

function Cover({ event, className }: { event: LumaEvent; className: string }) {
  if (!event.coverUrl) return null;
  return (
    <Image
      src={event.coverUrl}
      alt=""
      width={160}
      height={160}
      sizes="220px"
      className={`photo aspect-square shrink-0 ${className}`}
    />
  );
}

/**
 * Upcoming events from the BAISH Luma calendar, then a few recent ones. With
 * nothing scheduled, it says so; the calendar can be followed either way.
 */
export async function LumaEvents({
  locale,
  dict,
}: {
  locale: AppLocale;
  dict: Dictionary;
}) {
  const t = dict.activities.events;
  const [upcoming, past] = await Promise.all([getUpcomingEvents(6), getPastEvents(3)]);

  return (
    <div>
      {upcoming.length > 0 ? (
        <ol className="rows">
          {upcoming.map((event) => {
            const { day, time } = dateParts(event, locale);
            const place = event.online
              ? t.online
              : [event.venue, event.city].filter(Boolean).join(", ");
            const full = !event.registrationOpen || event.spotsRemaining === 0;
            const fewSpots =
              !full && event.spotsRemaining !== null && event.spotsRemaining <= FEW_SPOTS;
            return (
              <li
                key={event.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 md:grid-rows-[auto_1fr]"
              >
                <div>
                  <h3>
                    <SmartLink href={event.url} locale={locale} className="hover:underline">
                      {event.name}
                    </SmartLink>
                  </h3>
                  <p className="mt-1">
                    <time dateTime={event.startAt}>
                      <strong>{day}</strong>
                      {!event.allDay && `, ${time}`}
                    </time>
                    {place && ` · ${place}`}
                  </p>
                </div>
                <Cover event={event} className="col-start-2 w-24 md:row-span-2 md:w-36" />
                <p className="actions max-md:col-span-2 md:col-start-1 md:row-start-2">
                  <a
                    className="button button-small"
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${full ? t.waitlist : t.register}: ${event.name}`}
                  >
                    {full ? t.waitlist : t.register}
                  </a>
                  {fewSpots && (
                    <span className="small">
                      {t.spotsLeft.replace("{count}", String(event.spotsRemaining))}
                    </span>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="prose border-y border-rule py-6">
          <h3>{t.emptyTitle}</h3>
          <p>{t.emptyText}</p>
        </div>
      )}

      <p className="actions mt-6">
        <SmartLink href={LUMA_GOOGLE_CALENDAR_URL} locale={locale} className="link">
          {t.subscribe}
        </SmartLink>
        <SmartLink href={LUMA_CALENDAR_URL} locale={locale} className="link">
          {t.follow}
        </SmartLink>
      </p>

      {past.length > 0 && (
        <>
          <h3 className="mt-12">{t.pastTitle}</h3>
          <ul className="mt-5 grid gap-6 md:grid-cols-3">
            {past.map((event) => (
              <li key={event.id}>
                <SmartLink
                  href={event.url}
                  locale={locale}
                  className="group flex gap-4 md:block"
                >
                  <Cover event={event} className="w-20 md:w-full" />
                  <span className="block md:mt-3">
                    <span className="small block text-grey">
                      {dateParts(event, locale).full}
                    </span>
                    <span className="block leading-snug text-ink group-hover:underline">
                      {event.name}
                    </span>
                  </span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
