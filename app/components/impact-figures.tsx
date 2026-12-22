import type { Dictionary } from "@/app/[locale]/dictionaries";
import { impactValue } from "@/app/data/impact";
import type { AppLocale } from "@/i18n.config";
import styles from "./impact-figures.module.css";

/** Headline numbers in a line, each with what it counts: "6 cohorts since…" */
export function ImpactFigures({
  keys,
  locale,
  dict,
}: {
  keys: (keyof Dictionary["impactLabels"])[];
  locale: AppLocale;
  dict: Dictionary;
}) {
  return (
    <ul className={styles.figures}>
      {keys.map((key) => (
        <li key={key}>
          <span className={styles.value}>{impactValue(key, locale)}</span>{" "}
          {dict.impactLabels[key]}
        </li>
      ))}
    </ul>
  );
}
