import { pathStops, whereNow, type SuccessStory } from "@/app/data/stories";

/** Wraps known acronyms in <abbr>, so the paths explain themselves. */
function withGlossary(text: string, glossary: Record<string, string>) {
  return text.split(/(\b[A-Z]{3,5}\b)/).map((part, i) =>
    glossary[part] ? (
      <abbr key={i} title={glossary[part]} className="no-underline">
        {part}
      </abbr>
    ) : (
      part
    ),
  );
}

/**
 * What members went on to do. A story leads with the person's own words when
 * we have a verbatim quote, and with what happened otherwise.
 */
export function MemberStories({
  stories,
  glossary,
  roles,
}: {
  stories: SuccessStory[];
  glossary: Record<string, string>;
  /** Team roster roles by id, for where each person is now */
  roles: Record<string, string>;
}) {
  return (
    <ul className="grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-12 md:grid-cols-2">
      {stories.map((story) => (
        <li key={story.id} className="border-t border-rule pt-5">
          <figure>
            {story.quote ? <blockquote>“{story.quote}”</blockquote> : <p>{story.text}</p>}
            <figcaption>
              <strong>
                {story.link ? (
                  <a
                    href={story.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {story.name}
                  </a>
                ) : (
                  story.name
                )}
              </strong>
              , {whereNow(story, roles)}
              <span className="block text-grey">
                {withGlossary(pathStops(story).join(" → "), glossary)}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
