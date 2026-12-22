import type { ReactNode, Ref } from "react";
import type { Dictionary } from "@/app/[locale]/dictionaries";
import { TransitionLink } from "./transition-link";
import styles from "./mobile-menu.module.css";

/**
 * The navigation on phones: a full-screen native dialog, which gives us focus
 * trapping, Escape to close and focus return. The header opens it. While it
 * is closed its links are not rendered on screen, so Next does not prefetch
 * them.
 */
export function MobileMenu({
  ref,
  t,
  links,
  languageLink,
}: {
  ref: Ref<HTMLDialogElement>;
  t: Dictionary["header"];
  links: { href: string; label: string; current: boolean }[];
  languageLink: ReactNode;
}) {
  return (
    <dialog
      ref={ref}
      className={styles.menu}
      aria-label={t.menu}
      onClick={(event) => {
        // Any link leaves the menu, also one to the page we are on
        if ((event.target as Element).closest("a")) event.currentTarget.close();
      }}
    >
      <form method="dialog" className={styles.top}>
        <button type="submit" className={styles.close}>
          <span className="sr-only">{t.closeMenu}</span>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </button>
      </form>
      <nav aria-label={t.menu}>
        <ul className={styles.links}>
          {links.map(({ href, label, current }) => (
            <li key={href}>
              <TransitionLink href={href} aria-current={current ? "page" : undefined}>
                {label}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>
      {languageLink}
    </dialog>
  );
}
