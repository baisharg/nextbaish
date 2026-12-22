"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { Dictionary } from "@/app/[locale]/dictionaries";
import { buildLangSwitchHref, withLocale } from "@/app/utils/locale";
import { i18n, type AppLocale } from "@/i18n.config";
import { MobileMenu } from "./mobile-menu";
import { TransitionLink } from "./transition-link";
import styles from "./header.module.css";

const NAV_PAGES = ["about", "activities", "research", "resources", "contact"] as const;

/** The site's name, links to its pages, and the other language. */
export function Header({ locale, t }: { locale: AppLocale; t: Dictionary["header"] }) {
  const pathname = usePathname() ?? `/${locale}`;
  const menuRef = useRef<HTMLDialogElement>(null);
  const otherLocale = i18n.locales.find((l) => l !== locale)!;

  const links = NAV_PAGES.map((page) => {
    const href = withLocale(locale, `/${page}`);
    return {
      href,
      label: t.nav[page],
      current: pathname === href || pathname.startsWith(`${href}/`),
    };
  });

  // A plain link, not a view transition: switching locale remounts the
  // [locale] layout, including the ViewTransitions provider, so the
  // transition never finishes and the browser shows the old page until it
  // times out (4s in Chrome).
  const languageLink = (
    <Link
      href={buildLangSwitchHref(pathname, otherLocale)}
      lang={otherLocale}
      className={styles.language}
    >
      {t.languages[otherLocale]}
    </Link>
  );

  return (
    <header className={`wrap ${styles.header}`}>
      <TransitionLink href={withLocale(locale, "/")} className={styles.brand}>
        <Image src="/images/logo.svg" alt="" width={37} height={37} priority />
        BAISH
      </TransitionLink>

      <nav className={styles.nav}>
        {links.map(({ href, label, current }) => (
          <TransitionLink key={href} href={href} aria-current={current ? "page" : undefined}>
            {label}
          </TransitionLink>
        ))}
      </nav>

      {languageLink}

      <button
        type="button"
        className={styles.menuButton}
        aria-haspopup="dialog"
        onClick={() => menuRef.current?.showModal()}
      >
        <span className="sr-only">{t.openMenu}</span>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
          <path d="M3 8.5h18M3 15.5h18" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      </button>

      <MobileMenu ref={menuRef} t={t} links={links} languageLink={languageLink} />
    </header>
  );
}
