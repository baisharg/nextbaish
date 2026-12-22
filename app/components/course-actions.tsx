import type { Dictionary } from "@/app/[locale]/dictionaries";
import { resolveApplyUrl, type CourseOpportunity } from "@/app/data/course-opportunities";
import type { AppLocale } from "@/i18n.config";
import { SmartLink } from "./smart-link";

/**
 * The link to a course's form. It is a solid button only while applications
 * are open; the rest of the time it asks to be notified, as a plain link.
 */
export function CourseApplyLink({
  course,
  dict,
}: {
  course: CourseOpportunity;
  dict: Dictionary;
}) {
  const { cta, items } = dict.courses;
  const open = course.status === "applications_open";
  return (
    <a
      className={open ? "button button-small" : "link"}
      href={resolveApplyUrl(course)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${cta[course.status]}: ${items[course.id].title}`}
    >
      {cta[course.status]}
    </a>
  );
}

/** Under a course: apply or be notified, and where to read more. */
export function CourseActions({
  course,
  readMore,
  locale,
  dict,
}: {
  course: CourseOpportunity;
  readMore: { label: string; href: string };
  locale: AppLocale;
  dict: Dictionary;
}) {
  return (
    <div className="actions">
      <CourseApplyLink course={course} dict={dict} />
      {course.status === "applications_open" && (
        <strong>{dict.courses.applicationsOpen}</strong>
      )}
      <SmartLink href={readMore.href} locale={locale} className="link">
        {readMore.label}
      </SmartLink>
    </div>
  );
}
