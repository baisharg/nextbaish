import { HugeiconsIcon } from "@hugeicons/react";
import {
  GithubIcon,
  Globe02Icon,
  GraduationScrollIcon,
  InstagramIcon,
  Linkedin01Icon,
} from "@hugeicons/core-free-icons";
import type { TeamLinks } from "@/app/data/team";

const LINKS: {
  key: keyof TeamLinks;
  label: string;
  icon: typeof GithubIcon;
}[] = [
  { key: "github", label: "GitHub", icon: GithubIcon },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin01Icon },
  { key: "website", label: "Website", icon: Globe02Icon },
  { key: "scholar", label: "Google Scholar", icon: GraduationScrollIcon },
  { key: "instagram", label: "Instagram", icon: InstagramIcon },
];

/** A person's profiles elsewhere, as a row of icons. */
export function TeamLinksRow({ name, links }: { name: string; links?: TeamLinks }) {
  const entries = LINKS.filter(({ key }) => links?.[key]);
  if (entries.length === 0) return null;
  return (
    <ul className="mt-2 flex gap-3">
      {entries.map(({ key, label, icon }) => (
        <li key={key}>
          <a
            href={links?.[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name}: ${label}`}
            // Padding with a matching negative margin gives a 28px tap target
            // without moving the 20px icon
            className="-m-1 block p-1 hover:text-violet"
          >
            <HugeiconsIcon icon={icon} size={20} />
          </a>
        </li>
      ))}
    </ul>
  );
}
