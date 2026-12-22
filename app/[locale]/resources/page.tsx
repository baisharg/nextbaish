import type { Metadata } from "next";
import { Futures } from "@/app/components/futures/futures";
import { BreadcrumbJsonLd } from "@/app/components/json-ld";
import { MetrChart } from "@/app/components/metr-chart";
import { PageIntro } from "@/app/components/page-intro";
import { SmartLink } from "@/app/components/smart-link";
import {
  LUMA_CALENDAR_URL,
  NEWSLETTER_SUBSCRIBE_URL,
  WHATSAPP_URL,
} from "@/app/constants/links";
import { fillImpact } from "@/app/data/impact";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";
import styles from "./resources.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("resources", isAppLocale(locale) ? locale : "en");
}

/**
 * The case for taking AI seriously: the evidence, what could go wrong, and
 * what could go right. The futures drawing marks that last turn.
 */
export default async function ResourcesPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.resources;
  const { evidence, risks, upside, study } = t;
  const { involved } = dict.home;

  const readings = [study.fundamentalReading, study.standardCourses];
  const nextSteps = [
    { ...involved.social, href: LUMA_CALENDAR_URL },
    { ...involved.whatsapp, href: WHATSAPP_URL },
    { ...involved.newsletter, href: NEWSLETTER_SUBSCRIBE_URL },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.resources },
        ]}
        locale={locale}
      />

      <PageIntro
        title={t.title}
        jumpsLabel={dict.jumpLinksLabel}
        jumps={[
          { href: "#evidence", label: t.jumps.evidence },
          { href: "#risks", label: t.jumps.risks },
          { href: "#study", label: t.jumps.study },
        ]}
      >
        <p>{t.description}</p>
      </PageIntro>

      <section className="wrap section" id="evidence">
        <div className="split">
          <h2>{evidence.heading}</h2>
          <p>{evidence.intro}</p>
        </div>
        <div className="mt-12">
          <MetrChart {...evidence.chart} />
        </div>
        <div className="mt-10 grid gap-x-12 gap-y-5 md:grid-cols-3">
          {evidence.explanation.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <dl className="ledger mt-14">
          {evidence.stats.items.map((stat) => (
            <div key={stat.value}>
              <dt>
                <span className="block text-ink">{stat.label}</span>
                <span className="small mt-1 block">{stat.note}</span>
              </dt>
              <dd className="text-[clamp(1.9rem,2.7vw,2.6rem)]!">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap section" id="risks">
        <div className="split">
          <h2>{risks.heading}</h2>
          <p>{risks.intro}</p>
        </div>
        <ul className="rows mt-12">
          {risks.risks.map((risk) => (
            <li key={risk.id} className="split">
              <h3>{risk.title}</h3>
              <div>
                <p>{risk.description}</p>
                <p className="actions mt-3">
                  <SmartLink href={risk.readMoreUrl} locale={locale} className="link">
                    {risks.readMoreLabel}
                  </SmartLink>
                  <SmartLink href={risk.podcastUrl} locale={locale} className="link">
                    {risks.podcastLabel}
                  </SmartLink>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={`section ${styles.upside}`}>
        <Futures scene="upside" />
        <div className="wrap">
          <div className="split">
            <h2>{upside.heading}</h2>
            <p className="lede">{upside.body}</p>
          </div>
          <p className={styles.now}>
            <SmartLink
              href="/activities#courses"
              locale={locale}
              className="button"
              data-futures-now
              data-futures-lift
            >
              {dict.home.hero.seeCourses}
            </SmartLink>
          </p>
        </div>
      </section>

      <section className="wrap section split" id="study">
        <div className="prose">
          <h2>{study.title}</h2>
          <p>{study.description}</p>
        </div>
        <div>
          {readings.map((group) => (
            <div key={group.title} className="mb-12">
              <h3>{group.title}</h3>
              <ul className="rows mt-4">
                {group.items.map((item) => (
                  <li key={item.url}>
                    <SmartLink href={item.url} locale={locale} className="link">
                      {item.name}
                    </SmartLink>
                    <p className="small text-grey">
                      {item.createdBy} · {item.category}
                    </p>
                    <p className="mt-1">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <h3>{study.related.title}</h3>
          <ul className="rows mt-4">
            {study.related.items.map((item) => (
              <li key={item.url}>
                <SmartLink href={item.url} locale={locale} className="link">
                  {item.title}
                </SmartLink>
                <p className="mt-1">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section split">
        <h2>{t.next.title}</h2>
        <ul className="rows">
          {nextSteps.map((step) => (
            <li key={step.href}>
              <h3>{step.title}</h3>
              <p className="mt-1">{fillImpact(step.text, locale)}</p>
              <p className="mt-2">
                <SmartLink href={step.href} locale={locale} className="link">
                  {step.cta}
                </SmartLink>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
