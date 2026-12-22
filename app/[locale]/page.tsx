import type { Metadata } from "next";
import { CourseApplyLink } from "@/app/components/course-actions";
import { Futures } from "@/app/components/futures/futures";
import { ImpactFigures } from "@/app/components/impact-figures";
import { BreadcrumbJsonLd, OrganizationJsonLd } from "@/app/components/json-ld";
import { Photo } from "@/app/components/photo";
import { SmartLink } from "@/app/components/smart-link";
import {
  AISAR_URL,
  LUMA_CALENDAR_URL,
  NEWSLETTER_SUBSCRIBE_URL,
  WHATSAPP_URL,
} from "@/app/constants/links";
import { getCourseOpportunities } from "@/app/data/course-opportunities";
import { fillImpact } from "@/app/data/impact";
import { SUCCESS_STORIES, whereNow, withStoryCopy } from "@/app/data/stories";
import { pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "./dictionaries";
import styles from "./home.module.css";

type Props = { params: Promise<{ locale: string }> };

const NEWEST_PAPERS = 3;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("home", isAppLocale(locale) ? locale : "en");
}

/**
 * The home page is one picture: at the top the past runs into "See courses",
 * where 3 of 88 possible futures rise. What BAISH does follows, without any
 * lines, and the page closes on the same drawing with 30 rising.
 */
export default async function HomePage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const { hero, why, community, members, labs, involved } = dict.home;
  const t = dict.courses;

  const courses = await getCourseOpportunities();
  const anyOpen = courses.some((course) => course.status === "applications_open");
  const quoted = withStoryCopy(SUCCESS_STORIES, dict.about.impact.stories).filter(
    (story) => story.featured && story.quote,
  );
  const papers = dict.research.publications.items.slice(0, NEWEST_PAPERS);

  const ways = [
    { ...involved.social, href: LUMA_CALENDAR_URL },
    { ...involved.whatsapp, href: WHATSAPP_URL },
    { ...involved.newsletter, href: NEWSLETTER_SUBSCRIBE_URL },
  ];

  return (
    <>
      <OrganizationJsonLd />
      <BreadcrumbJsonLd
        items={[{ name: dict.home.breadcrumb.home, url: "" }]}
        locale={locale}
      />

      <section className={styles.hero}>
        <Futures scene="opening" />
        <div className="wrap">
          <h1>{hero.title}</h1>
          <p className="lede">{fillImpact(hero.tagline, locale)}</p>
          <p className={styles.now}>
            <a className="button" href="#programs" data-futures-now data-futures-lift>
              {anyOpen ? hero.viewOpenCourses : hero.seeCourses}
            </a>
          </p>
          <p className={styles.afterNow}>
            <SmartLink
              href={WHATSAPP_URL}
              locale={locale}
              className="link"
              data-futures-clear
              data-futures-lift
            >
              {hero.whatsapp}
            </SmartLink>
          </p>
        </div>
      </section>

      <section className={`wrap ${styles.why}`}>
        <h2 className={styles.outcomes}>
          {why.ifItGoesWell} <span>{why.ifItDoesNot}</span>
        </h2>
        <div className={styles.reasons}>
          <div className="prose">
            <p>{why.text}</p>
            <p>
              <SmartLink href="/resources" locale={locale} className="link">
                {why.cta}
              </SmartLink>
            </p>
          </div>
          {[why.argentina, why.whoRunsIt].map(({ label, text }) => (
            <p key={label}>
              <strong>{label}.</strong> {text}
            </p>
          ))}
        </div>
      </section>

      <section className={`wrap section ${styles.programs}`} id="programs">
        <div>
          <h2>{t.title}</h2>
          <ul className={`rows ${styles.courses}`}>
            {courses.map((course) => {
              const { title, duration, format } = t.items[course.id];
              const open = course.status === "applications_open";
              return (
                <li key={course.id}>
                  <h3>
                    <SmartLink href={`/activities#${course.id}`} locale={locale}>
                      {title}
                    </SmartLink>
                  </h3>
                  <p className="small">
                    {duration} · {format}
                    {open && (
                      <>
                        {" · "}
                        <strong>{t.applicationsOpen}</strong>
                      </>
                    )}
                  </p>
                  <CourseApplyLink course={course} dict={dict} />
                </li>
              );
            })}
            <li>
              <h3>
                <SmartLink href="/activities#aisar" locale={locale}>
                  {t.aisar.title}
                </SmartLink>
              </h3>
              <p className="small">
                {t.aisar.duration} · {t.aisar.details[0]}
              </p>
              <SmartLink href={AISAR_URL} locale={locale} className="link">
                {t.aisar.cta}
              </SmartLink>
            </li>
          </ul>
          <div className={`prose ${styles.coursesNote}`}>
            <p>{t.description}</p>
            <ImpactFigures
              keys={["courseCohorts", "courseRecommendScore"]}
              locale={locale}
              dict={dict}
            />
            {!anyOpen && <p className="text-ink">{t.notOpenYet}</p>}
          </div>
        </div>
        <Photo
          id="coding-workshop-golden-hour"
          dict={dict}
          sizes="(max-width: 700px) 100vw, 40vw"
          className={styles.workshopPhoto}
        />
      </section>

      <section className={`section ${styles.people}`}>
        <div className={`prose ${styles.community}`}>
          <h2>{community.title}</h2>
          <p>{community.text}</p>
          <ImpactFigures
            keys={["communityMembers", "socialAttendance"]}
            locale={locale}
            dict={dict}
          />
          <p>
            <SmartLink href="/activities#events" locale={locale} className="link">
              {involved.social.cta}
            </SmartLink>
          </p>
        </div>
        <Photo
          id="team-argentina-flag"
          dict={dict}
          sizes="(max-width: 700px) 100vw, 60vw"
          className={styles.flagPhoto}
        />
        <Photo
          id="community-group-photo"
          dict={dict}
          sizes="(max-width: 700px) 62vw, 34vw"
          className={styles.groupPhoto}
        />
        <div className={styles.members}>
          <h2>{members.title}</h2>
          <ImpactFigures
            keys={["fellowshipPlacements", "fullTimeRoles"]}
            locale={locale}
            dict={dict}
          />
          {quoted.map((story) => (
            <figure key={story.id}>
              <blockquote>“{story.quote}”</blockquote>
              <figcaption>
                <strong>{story.name}</strong>, {whereNow(story, dict.about.team.roles)}
              </figcaption>
            </figure>
          ))}
          <p>
            <SmartLink href="/about#impact" locale={locale} className="link">
              {members.cta}
            </SmartLink>
          </p>
        </div>
      </section>

      <section className="wrap section split">
        <div className="prose">
          <h2>{labs.title}</h2>
          <p>{labs.text}</p>
          <ImpactFigures keys={["publications"]} locale={locale} dict={dict} />
          <p>
            <SmartLink href="/research#labs" locale={locale} className="link">
              {labs.cta}
            </SmartLink>
          </p>
        </div>
        <ul className="rows">
          {papers.map((paper) => (
            <li key={paper.title}>
              <h3 className={styles.paper}>{paper.title}</h3>
              <p className="small">{paper.venue}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Links on other sites point here */}
      <section className={`section ${styles.closing}`} id="get-involved">
        <Futures scene="closing" />
        <div className="wrap">
          <div className="split">
            <div className="prose">
              <h2>{involved.title}</h2>
              <p>{involved.description}</p>
            </div>
            <ul className="rows">
              {ways.map((way) => (
                <li key={way.href} data-futures-lift="3">
                  <h3>
                    <SmartLink href={way.href} locale={locale} className={styles.way}>
                      {way.title}
                    </SmartLink>
                  </h3>
                  <p className="small">{fillImpact(way.text, locale)}</p>
                </li>
              ))}
              <li>
                <p className="small">
                  <strong>{involved.press.title}</strong> {involved.press.text}{" "}
                  <SmartLink href="/contact#press" locale={locale} className="link">
                    {involved.press.cta}
                  </SmartLink>
                </p>
              </li>
            </ul>
          </div>
          <p className={styles.closingNow}>
            <SmartLink
              href={WHATSAPP_URL}
              locale={locale}
              className="button"
              data-futures-now
              data-futures-lift
            >
              {involved.whatsapp.cta}
            </SmartLink>
          </p>
        </div>
      </section>
    </>
  );
}
