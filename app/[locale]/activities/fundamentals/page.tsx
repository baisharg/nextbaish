import type { Metadata } from "next";
import { ActivityDetail } from "@/app/components/activity-detail";
import { CourseActions } from "@/app/components/course-actions";
import { BreadcrumbJsonLd, CourseJsonLd } from "@/app/components/json-ld";
import { getCourseOpportunity } from "@/app/data/course-opportunities";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../../dictionaries";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("activities/fundamentals", isAppLocale(locale) ? locale : "en");
}

export default async function FundamentalsPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const { breadcrumb, labels, fundamentals: t } = dict.activities;
  const course = await getCourseOpportunity("technical-ai-safety-course");

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: breadcrumb.home, url: "" },
          { name: breadcrumb.current, url: PAGE_PATHS.activities },
          { name: t.title, url: PAGE_PATHS["activities/fundamentals"] },
        ]}
        locale={locale}
      />
      <CourseJsonLd name={t.title} description={t.description} duration={t.duration} />
      <ActivityDetail
        title={t.title}
        description={t.description}
        overview={t.overview}
        facts={[
          { label: labels.duration, value: t.duration },
          { label: labels.time, value: t.fellowshipPeriod },
        ]}
        actions={
          <CourseActions
            course={course}
            readMore={{ label: t.viewCurriculum, href: course.learnMoreUrl }}
            locale={locale}
            dict={dict}
          />
        }
        lists={[
          { title: t.whatToExpect, items: t.expectations },
          { title: t.whoWeSeek, items: t.seekCriteria },
        ]}
      />
    </>
  );
}
