import type { Dictionary } from "@/app/[locale]/dictionaries";
import {
  AISAR_URL,
  INSTAGRAM_URL,
  LUMA_CALENDAR_URL,
  NEWSLETTER_SUBSCRIBE_URL,
  ORGANIZATION_LINKEDIN_URL,
  WHATSAPP_URL,
} from "@/app/constants/links";
import { FUNDERS } from "@/app/data/funders";
import type { AppLocale } from "@/i18n.config";
import { SmartLink } from "./smart-link";
import styles from "./footer.module.css";

/** The site's pages, BAISH elsewhere, and who funds it. */
export function Footer({ locale, dict }: { locale: AppLocale; dict: Dictionary }) {
  const { nav, links, supportedBy, copyright } = dict.footer;

  const pages = [
    { label: nav.about, href: "/about" },
    { label: nav.activities, href: "/activities" },
    { label: nav.research, href: "/research" },
    { label: nav.resources, href: "/resources" },
    { label: nav.contact, href: "/contact" },
    { label: nav.privacyPolicy, href: "/privacy-policy" },
  ];
  const elsewhere = [
    { label: links.whatsapp, href: WHATSAPP_URL },
    { label: links.luma, href: LUMA_CALENDAR_URL },
    { label: links.newsletter, href: NEWSLETTER_SUBSCRIBE_URL },
    { label: links.instagram, href: INSTAGRAM_URL },
    { label: links.linkedin, href: ORGANIZATION_LINKEDIN_URL },
    { label: links.aisar, href: AISAR_URL },
  ];
  const funders = FUNDERS.map((funder) => dict.about.support[funder.id].name);

  return (
    <footer className={`wrap ${styles.footer}`}>
      {[pages, elsewhere].map((column) => (
        <ul key={column[0].href} className={styles.links}>
          {column.map(({ label, href }) => (
            <li key={href}>
              <SmartLink href={href} locale={locale}>
                {label}
              </SmartLink>
            </li>
          ))}
        </ul>
      ))}
      <p className={styles.funders}>
        {supportedBy} {funders.join(" · ")}
      </p>
      <p className={styles.funders}>
        © {new Date().getFullYear()} BAISH. {copyright}
      </p>
    </footer>
  );
}
