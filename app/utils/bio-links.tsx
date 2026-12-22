import type { ReactNode } from "react";

/** Links a bio can mention in the dictionaries as `{key}` */
const BIO_LINKS: Record<string, { href: string; text: string }> = {
  conceptProbeLink: {
    href: "https://github.com/mneuronico/concept-probe",
    text: "concept-probe",
  },
  nicoBookLink: {
    href: "https://sigloxxieditores.com.ar/libro/que-es-y-que-no-es-la-inteligencia-artificial/",
    text: "¿Qué es (y qué no es) la inteligencia artificial?",
  },
};

/** A bio with its `{key}` placeholders as links; unknown ones stay visible */
export function renderWithBioLinks(bio: string): ReactNode[] {
  // Splitting on a capture group puts every second piece inside the braces
  return bio.split(/\{(\w+)\}/).map((piece, index) => {
    if (index % 2 === 0) return piece;
    const link = BIO_LINKS[piece];
    if (!link) return `{${piece}}`;
    return (
      <a
        key={piece}
        href={link.href}
        className="link"
        target="_blank"
        rel="noopener noreferrer"
      >
        {link.text}
      </a>
    );
  });
}
