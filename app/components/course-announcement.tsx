import type { Dictionary } from "@/app/[locale]/dictionaries";
import { getCourseOpportunities } from "@/app/data/course-opportunities";
import type { AppLocale } from "@/i18n.config";
import { AnnouncementBar } from "./announcement-bar";
import { SmartLink } from "./smart-link";

/** Strip above every page while applications for any course are open. */
export async function CourseAnnouncement({
  locale,
  dict,
}: {
  locale: AppLocale;
  dict: Dictionary;
}) {
  const t = dict.announcement;
  const courses = await getCourseOpportunities();
  if (!courses.some((course) => course.status === "applications_open")) return null;

  return (
    <AnnouncementBar id={`${t.id}-open`} dismissLabel={t.dismiss}>
      {t.open}{" "}
      <SmartLink href="/#programs" locale={locale} className="link">
        {t.cta}
      </SmartLink>
    </AnnouncementBar>
  );
}
