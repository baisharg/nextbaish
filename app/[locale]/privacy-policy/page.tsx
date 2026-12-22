import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BreadcrumbJsonLd } from "@/app/components/json-ld";
import { PageIntro } from "@/app/components/page-intro";
import { SmartLink } from "@/app/components/smart-link";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("privacyPolicy", isAppLocale(locale) ? locale : "en");
}

export default async function PrivacyPolicyPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.privacyPolicy;
  const { approach, dataCollection, noTracking, thirdParty, rights, changes, contact } =
    t.sections;

  const sections: { title: string; content: ReactNode }[] = [
    approach,
    dataCollection,
    noTracking,
    {
      title: thirdParty.title,
      content: (
        <>
          {thirdParty.content}{" "}
          <SmartLink href="https://substack.com/privacy" locale={locale} className="link">
            {thirdParty.substackLink}
          </SmartLink>{" "}
          {thirdParty.content2}
        </>
      ),
    },
    rights,
    changes,
    {
      title: contact.title,
      content: (
        <>
          {contact.content}{" "}
          <SmartLink href="/contact" locale={locale} className="link">
            {contact.contactLink}
          </SmartLink>
          .
        </>
      ),
    },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.privacyPolicy },
        ]}
        locale={locale}
      />
      <PageIntro title={t.title} />
      <div className="wrap rows mt-14">
        {sections.map(({ title, content }) => (
          <section key={title} className="split">
            <h2 className="text-[clamp(1.3rem,1.75vw,1.6rem)] leading-tight">{title}</h2>
            <p>{content}</p>
          </section>
        ))}
      </div>
    </>
  );
}
