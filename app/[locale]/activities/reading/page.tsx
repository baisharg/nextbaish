import type { Metadata } from "next";
import { ActivityDetail } from "@/app/components/activity-detail";
import { BreadcrumbJsonLd, EventJsonLd } from "@/app/components/json-ld";
import { SmartLink } from "@/app/components/smart-link";
import { PAPER_CLUB_TELEGRAM_URL, PAPER_CLUB_YOUTUBE_URL } from "@/app/constants/links";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../../dictionaries";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("activities/reading", isAppLocale(locale) ? locale : "en");
}

export default async function ReadingPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const { breadcrumb, labels, reading: t } = dict.activities;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: breadcrumb.home, url: "" },
          { name: breadcrumb.current, url: PAGE_PATHS.activities },
          { name: t.title, url: PAGE_PATHS["activities/reading"] },
        ]}
        locale={locale}
      />
      <EventJsonLd name={t.title} description={t.description} />
      <ActivityDetail
        title={t.title}
        description={t.description}
        overview={t.overview}
        facts={[
          { label: labels.date, value: t.schedule },
          { label: labels.time, value: t.time },
          { label: labels.location, value: t.location },
          { label: labels.paper, value: t.paper },
          { label: labels.discussionLead, value: t.discussionLead },
        ]}
        actions={
          <>
            <SmartLink href={PAPER_CLUB_TELEGRAM_URL} locale={locale} className="link">
              {t.telegramGroup}
            </SmartLink>
            <SmartLink href={PAPER_CLUB_YOUTUBE_URL} locale={locale} className="link">
              {t.youtubeChannel}
            </SmartLink>
          </>
        }
        lists={[
          { title: t.selectionCriteriaTitle, items: t.criteria },
          { title: t.sessionFormatTitle, items: t.format },
        ]}
      />
    </>
  );
}
