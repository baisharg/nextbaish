import type { Metadata } from "next";
import { BreadcrumbJsonLd, FAQJsonLd } from "@/app/components/json-ld";
import { PageIntro } from "@/app/components/page-intro";
import { SmartLink } from "@/app/components/smart-link";
import {
  EITAN_BOOKING_URL,
  INSTAGRAM_URL,
  LUMA_CALENDAR_URL,
  NEWSLETTER_SUBSCRIBE_URL,
  ORGANIZATION_LINKEDIN_URL,
  WHATSAPP_URL,
} from "@/app/constants/links";
import { fillImpact } from "@/app/data/impact";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";
import styles from "./contact.module.css";

type Props = { params: Promise<{ locale: string }> };

const FORM_ACTION = "https://formspree.io/f/xjkyoknb";
const FORM = "#contact-form";
/** Stands for a link to the Resources page in the FAQ answers */
const RESOURCES_LINK = "{resourcesLink}";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("contact", isAppLocale(locale) ? locale : "en");
}

export default async function ContactPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.contact;
  const { form, routes, faq } = t;
  const { links } = dict.footer;
  const writeToUs = { label: routes.writeToUs, href: FORM };

  // One row per reason to get in touch, each with the channel that fits it
  const rows = [
    {
      ...routes.course,
      links: [{ label: dict.home.hero.seeCourses, href: "/activities#courses" }],
    },
    {
      ...routes.community,
      links: [
        { label: links.whatsapp, href: WHATSAPP_URL },
        { label: links.luma, href: LUMA_CALENDAR_URL },
      ],
    },
    {
      ...routes.career,
      links: [writeToUs, { label: routes.bookACall, href: EITAN_BOOKING_URL }],
    },
    { ...routes.research, links: [writeToUs] },
    // The home page links to #press
    { ...routes.press, id: "press", links: [writeToUs] },
    {
      ...routes.follow,
      links: [
        { label: links.newsletter, href: NEWSLETTER_SUBSCRIBE_URL },
        { label: links.instagram, href: INSTAGRAM_URL },
        { label: links.linkedin, href: ORGANIZATION_LINKEDIN_URL },
      ],
    },
  ];

  return (
    <>
      <FAQJsonLd
        faqs={faq.items.map(({ question, answer }) => ({
          question,
          answer: answer.replace(RESOURCES_LINK, faq.resourcesPage),
        }))}
      />
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.contact },
        ]}
        locale={locale}
      />

      <PageIntro title={t.title}>
        <p>{t.description}</p>
      </PageIntro>

      <section className="wrap section split" id="contact-form">
        <div className="prose">
          <h2>{form.title}</h2>
          <p>{form.description}</p>
        </div>
        <form action={FORM_ACTION} method="POST" className={styles.form}>
          <label>
            {form.nameLabel}
            <input type="text" name="name" autoComplete="name" required />
          </label>
          <label>
            {form.emailLabel}
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            {form.messageLabel}
            <textarea name="message" rows={6} required />
          </label>
          <p className="actions">
            <button type="submit" className="button">
              {form.submit}
            </button>
            <button type="reset" className="link cursor-pointer">
              {form.clearForm}
            </button>
          </p>
        </form>
      </section>

      <section className="wrap section split">
        <h2>{routes.title}</h2>
        <ul className="rows">
          {rows.map((row) => (
            <li key={row.title} id={"id" in row ? row.id : undefined}>
              <h3>{row.title}</h3>
              <p className="mt-1">{fillImpact(row.text, locale)}</p>
              <p className="actions mt-2">
                {row.links.map(({ label, href }) => (
                  <SmartLink key={href} href={href} locale={locale} className="link">
                    {label}
                  </SmartLink>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section split">
        <h2>{faq.title}</h2>
        <div className="rows">
          {faq.items.map(({ question, answer }) => {
            const [before, after] = answer.split(RESOURCES_LINK);
            return (
              <details key={question} className={styles.question}>
                <summary>{question}</summary>
                <p className="mt-2">
                  {before}
                  {after !== undefined && (
                    <>
                      <SmartLink href="/resources" locale={locale} className="link">
                        {faq.resourcesPage}
                      </SmartLink>
                      {after}
                    </>
                  )}
                </p>
              </details>
            );
          })}
        </div>
      </section>
    </>
  );
}
