import type { ReactNode } from "react";

/** Shell or agent commands, one per line */
export function Commands({ lines }: { lines: string[] }) {
  return (
    <pre className="overflow-x-auto border border-rule bg-white/50 px-5 py-4 font-mono text-[0.9rem]/7 text-ink">
      <code>{lines.join("\n")}</code>
    </pre>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="bullets max-w-[58ch]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** A section of the page: heading and introduction, then its content */
export function WorkshopSection({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: string[];
  children: ReactNode;
}) {
  return (
    <section id={id} className="wrap section">
      <h2 className="max-w-[20em]">{title}</h2>
      <div className="lede prose mt-5 max-w-[34em]">
        {intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {children}
    </section>
  );
}

/** Entries side by side, as many as fit */
export function Columns({ children }: { children: ReactNode }) {
  return (
    <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(20rem,100%),1fr))] gap-x-14 gap-y-12">
      {children}
    </div>
  );
}

/** One entry of a <Columns>: title, text, details, link */
export function Entry({
  title,
  text,
  bullets = [],
  link,
  note,
  children,
}: {
  title: string;
  text: string;
  bullets?: string[];
  link?: { label: string; href: string };
  note?: string;
  /** Shown between the text and the bullets */
  children?: ReactNode;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-4">
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
      {bullets.length > 0 && <Bullets items={bullets} />}
      {link && (
        <p>
          <a href={link.href} className="link" target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        </p>
      )}
      {note && <p className="small">{note}</p>}
    </article>
  );
}

type Step = {
  title: string;
  summary: string;
  bullets: string[];
  callouts?: { title: string; text: string }[];
};

/** The numbered steps of a phase, each with the commands that run it */
export function Steps<Key extends string>({
  steps,
  commands,
}: {
  steps: Record<Key, Step>;
  commands: Record<Key, string[]>;
}) {
  return (
    <ol className="rows mt-12">
      {(Object.keys(commands) as Key[]).map((key, index) => {
        const { title, summary, bullets, callouts = [] } = steps[key];
        return (
          <li key={key} className="split !py-8">
            <div className="prose">
              <h3>
                {index + 1}. {title}
              </h3>
              <p>{summary}</p>
            </div>
            <div className="flex min-w-0 flex-col gap-5">
              {commands[key].length > 0 && <Commands lines={commands[key]} />}
              <Bullets items={bullets} />
              {callouts.map((callout) => (
                <p key={callout.title}>
                  <strong>{callout.title}.</strong> {callout.text}
                </p>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Two closing lists of a phase, side by side */
export function ClosingLists({
  lists,
}: {
  lists: { title: string; items: string[]; note?: string }[];
}) {
  return (
    <Columns>
      {lists.map(({ title, items, note }) => (
        <div key={title} className="flex flex-col gap-4">
          <h3>{title}</h3>
          <Bullets items={items} />
          {note && <p>{note}</p>}
        </div>
      ))}
    </Columns>
  );
}
