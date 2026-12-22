import type { ReactNode } from "react";

/** Top of every page but the home page: title, a few lines, and jump links. */
export function PageIntro({
  title,
  jumpsLabel,
  jumps = [],
  children,
}: {
  title: string;
  jumpsLabel?: string;
  /** Links to the sections of a long page */
  jumps?: { href: `#${string}`; label: string }[];
  children?: ReactNode;
}) {
  return (
    <header className="wrap pt-[clamp(2rem,5vw,4.5rem)]">
      <h1 className="max-w-[16em] text-[clamp(2.5rem,5.2vw,4.8rem)]">{title}</h1>
      {children && <div className="lede prose mt-6 max-w-[34em]">{children}</div>}
      {jumps.length > 0 && (
        <nav aria-label={jumpsLabel} className="mt-7">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {jumps.map(({ href, label }) => (
              <li key={href}>
                <a href={href} className="link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
