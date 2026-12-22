import type { Metadata } from "next";
import { CourseActions } from "@/app/components/course-actions";
import { ActivitiesEventsJsonLd, BreadcrumbJsonLd } from "@/app/components/json-ld";
import { LumaEvents } from "@/app/components/luma-events";
import { PageIntro } from "@/app/components/page-intro";
import { Photo } from "@/app/components/photo";
import { SmartLink } from "@/app/components/smart-link";
import { AISAR_URL } from "@/app/constants/links";
import {
  getCourseOpportunities,
  type CourseOpportunityId,
} from "@/app/data/course-opportunities";
import { fillImpact } from "@/app/data/impact";
import { PHOTOS, type PhotoId } from "@/app/data/photos";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";
import styles from "./activities.module.css";

type Props = { params: Promise<{ locale: string }> };

/** Courses with a page of their own, with the format and who it is for */
const COURSE_PAGES: Partial<Record<CourseOpportunityId, string>> = {
  "technical-ai-safety-course": PAGE_PATHS["activities/fundamentals"],
  "technical-ai-safety-project": PAGE_PATHS["activities/workshop"],
};

const GALLERY = Object.keys(PHOTOS) as PhotoId[];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("activities", isAppLocale(locale) ? locale : "en");
}

export default async function ActivitiesPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.activities;
  const { courses, community, events, gallery, pastPrograms, sisterProjects } = t;
  const { items: courseCopy, aisar, unsure, ...labels } = dict.courses;
  const opportunities = await getCourseOpportunities();
  const anyOpen = opportunities.some((c) => c.status === "applications_open");

  const network = [
    { ...sisterProjects.lanais, url: "https://lanais.org/" },
    { ...sisterProjects.fair, url: "https://fair-uba.com/" },
  ];

  return (
    <>
      <ActivitiesEventsJsonLd locale={locale} />
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.activities },
        ]}
        locale={locale}
      />

      <PageIntro
        title={t.title}
        jumpsLabel={dict.jumpLinksLabel}
        jumps={[
          { href: "#courses", label: t.jumps.courses },
          { href: "#community", label: t.jumps.community },
          { href: "#events", label: t.jumps.events },
          { href: "#gallery", label: t.jumps.gallery },
          { href: "#network", label: t.jumps.network },
        ]}
      >
        <p>{t.description}</p>
      </PageIntro>

      <section className="wrap section" id="courses">
        <div className="split">
          <h2>{courses.title}</h2>
          <div className="prose">
            <p>{courses.description}</p>
            <p>{fillImpact(courses.trackRecord, locale)}</p>
            {!anyOpen && <p className="text-ink">{labels.notOpenYet}</p>}
          </div>
        </div>

        <ul className="rows mt-12">
          {opportunities.map((course) => {
            const { title, description, duration, format, requirements } =
              courseCopy[course.id];
            return (
              <li key={course.id} id={course.id} className="split">
                <div>
                  <h3 className={styles.course}>{title}</h3>
                  <p className="small mt-1">
                    {duration} · {format}
                  </p>
                </div>
                <div className="prose">
                  <p>{description}</p>
                  {requirements.length > 0 && (
                    <p className="small">{requirements.join(" · ")}</p>
                  )}
                  <CourseActions
                    course={course}
                    readMore={{
                      label: labels.learnMore,
                      href: COURSE_PAGES[course.id] ?? course.learnMoreUrl,
                    }}
                    locale={locale}
                    dict={dict}
                  />
                </div>
              </li>
            );
          })}
          <li id="aisar" className="split">
            <div>
              <h3 className={styles.course}>{aisar.title}</h3>
              <p className="small mt-1">
                {aisar.duration} · {aisar.status}
              </p>
            </div>
            <div className="prose">
              <p>{aisar.description}</p>
              <p className="small">{aisar.details.join(" · ")}</p>
              <p>
                <SmartLink href={AISAR_URL} locale={locale} className="link">
                  {aisar.cta}
                </SmartLink>
              </p>
            </div>
          </li>
        </ul>

        <p className="mt-8 max-w-[75ch]">
          <strong>{unsure.title}</strong> {unsure.text}{" "}
          <SmartLink href="/contact#contact-form" locale={locale} className="link">
            {unsure.cta}
          </SmartLink>
        </p>

        <h3 className="mt-16">{courses.upcomingTitle}</h3>
        <ul className="mt-5 grid gap-x-12 gap-y-6 md:grid-cols-3">
          {courses.upcoming.map((course) => (
            <li key={course.title} className="border-t border-rule pt-4">
              <h4>{course.title}</h4>
              <p className="mt-1">{course.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section split" id="community">
        <div>
          <h2>{community.title}</h2>
          <p className="mt-4">{community.description}</p>
          <Photo
            id="retreat-study-session"
            dict={dict}
            sizes="(max-width: 700px) 100vw, 40vw"
            className="mt-10 aspect-[4/5] max-md:aspect-[4/3]"
          />
        </div>
        <ul className="rows">
          {community.items.map((item) => (
            <li key={item.id}>
              <h3>{item.title}</h3>
              <p className="mt-1">{fillImpact(item.description, locale)}</p>
              {item.cta && item.link && (
                <p className="mt-2">
                  <SmartLink href={item.link} locale={locale} className="link">
                    {item.cta}
                  </SmartLink>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section split" id="events">
        <div className="prose">
          <h2>{events.title}</h2>
          <p>{events.description}</p>
        </div>
        <LumaEvents locale={locale} dict={dict} />
      </section>

      <section className="section" id="gallery">
        <div className="wrap">
          <h2>{gallery.title}</h2>
        </div>
        <ul className={styles.gallery} tabIndex={0} aria-label={gallery.title}>
          {GALLERY.map((id) => (
            <li key={id} style={{ aspectRatio: PHOTOS[id].width / PHOTOS[id].height }}>
              <Photo id={id} dict={dict} sizes="(max-width: 700px) 80vw, 36rem" />
            </li>
          ))}
        </ul>

        <div className="wrap split mt-16">
          <h3>{pastPrograms.title}</h3>
          <ul className="rows">
            {pastPrograms.items.map((program) => (
              <li key={program.title}>
                <h4>{program.title}</h4>
                <p className="small text-grey">
                  {program.date} · {program.location}
                </p>
                <p className="mt-2">{program.description}</p>
                <p className="mt-2">
                  <SmartLink href={program.link} locale={locale} className="link">
                    {program.cta}
                  </SmartLink>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section split" id="network">
        <div className="prose">
          <h2>{sisterProjects.title}</h2>
          <p>{sisterProjects.description}</p>
        </div>
        <ul className="rows">
          {network.map((project) => (
            <li key={project.url}>
              <h3>{project.title}</h3>
              <p className="small text-grey">{project.subtitle}</p>
              <p className="mt-2">{project.description}</p>
              <p className="mt-2">
                <SmartLink href={project.url} locale={locale} className="link">
                  {sisterProjects.cta}
                </SmartLink>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
