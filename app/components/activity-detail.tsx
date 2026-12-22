import type { ReactNode } from "react";
import { PageIntro } from "./page-intro";

/**
 * The page of one activity: what it is, the facts and links beside it, and
 * lists such as the format and who it is for.
 */
export function ActivityDetail({
  title,
  description,
  overview,
  facts,
  actions,
  lists,
}: {
  title: string;
  description: string;
  overview: string;
  facts: { label: string; value: string }[];
  /** Links and buttons under the facts */
  actions: ReactNode;
  lists: { title: string; items: string[] }[];
}) {
  return (
    <>
      <PageIntro title={title}>
        <p>{description}</p>
      </PageIntro>

      <section className="wrap split mt-[clamp(3rem,6vw,5rem)]">
        <div className="bg-tint p-[clamp(1.5rem,3vw,2.25rem)]">
          <dl className="grid gap-4">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="small">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="actions mt-7">{actions}</div>
        </div>

        <div>
          <p className="lede text-ink">{overview}</p>
          {lists.map((list) => (
            <div key={list.title} className="mt-10">
              <h2 className="text-[clamp(1.5rem,2.2vw,2rem)]">{list.title}</h2>
              <ul className="bullets mt-4 max-w-[58ch]">
                {list.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
