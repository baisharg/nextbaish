import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/app/components/json-ld";
import { MemberCard, MemberPhoto } from "@/app/components/member-card";
import { PageIntro } from "@/app/components/page-intro";
import { SmartLink } from "@/app/components/smart-link";
import { TeamLinksRow } from "@/app/components/team-links";
import { EITAN_BOOKING_URL } from "@/app/constants/links";
import {
  isBaishAffiliatedAuthor,
  labsTeam,
  type TeamMemberId,
} from "@/app/data/team";
import { renderWithBioLinks } from "@/app/utils/footnotes";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary, type Dictionary } from "../dictionaries";

type Props = { params: Promise<{ locale: string }> };

type Publication = Omit<
  Dictionary["research"]["publications"]["items"][number],
  "links" | "award"
> & {
  links: { label: string; url: string }[];
  award?: string;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("research", isAppLocale(locale) ? locale : "en");
}

/** Newest year first; within a year the dictionary order is kept. */
function groupByYear(items: Publication[]): [number, Publication[]][] {
  const years = [...new Set(items.map((item) => item.year))].sort((a, b) => b - a);
  return years.map((year) => [year, items.filter((item) => item.year === year)]);
}

/** The author list, with researchers connected to BAISH in bold. */
function Authors({ authors }: { authors: string }) {
  return authors.split(/,\s*/).map((name, i) => (
    <span key={i}>
      {i > 0 && ", "}
      {isBaishAffiliatedAuthor(name) ? <strong>{name}</strong> : name}
    </span>
  ));
}

export default async function ResearchPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.research;
  const { labs, focusAreas, pathway, publications, involved } = t;
  const bios: Partial<Record<TeamMemberId, string>> = dict.about.team.bios;

  const members = labsTeam();
  const head = members.find((member) => member.labs === "head");
  const headBio = head && bios[head.id];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.research },
        ]}
        locale={locale}
      />

      <PageIntro
        title={t.title}
        jumpsLabel={dict.jumpLinksLabel}
        jumps={[
          { href: "#labs", label: t.jumps.labs },
          { href: "#directions", label: t.jumps.directions },
          { href: "#publications", label: t.jumps.publications },
        ]}
      >
        <p>{t.intro}</p>
      </PageIntro>

      <section className="wrap section" id="labs">
        <div className="split">
          <div className="prose">
            <h2>{labs.title}</h2>
            <p>{labs.paragraph1}</p>
            <p>{labs.paragraph2}</p>
          </div>
          <div>
            <h3>{labs.agendaTitle}</h3>
            <p className="mt-2">{labs.agendaIntro}</p>
            <ul className="rows mt-5 text-ink">
              {labs.agenda.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {head && (
          <div className="split mt-[calc(var(--gap)*0.75)]">
            <div className="max-w-[26rem]">
              <MemberPhoto member={head} sizes="(max-width: 700px) 100vw, 26rem" />
            </div>
            <div className="prose">
              <h3>{head.name}</h3>
              <p className="text-ink">{labs.roles.head}</p>
              {headBio && <p>{renderWithBioLinks(headBio)}</p>}
              <TeamLinksRow name={head.name} links={head.links} />
            </div>
          </div>
        )}

        <h3 className="mt-16">{labs.teamTitle}</h3>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
          {members
            .filter((member) => member !== head)
            .map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                role={member.labs && labs.roles[member.labs]}
              />
            ))}
        </ul>
      </section>

      <section className="wrap section" id="directions">
        <h2>{focusAreas.title}</h2>
        <p className="mt-4">{focusAreas.subtitle}</p>
        <ul className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-3">
          {focusAreas.areas.map((area) => (
            <li key={area.title} className="border-t border-rule pt-5">
              <h3>{area.title}</h3>
              <p className="mt-2">{area.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section split" id="pathway">
        <div className="prose">
          <h2>{pathway.title}</h2>
          <p>{pathway.subtitle}</p>
        </div>
        <ol className="rows">
          {pathway.steps.map((step) => (
            <li key={step.title}>
              <h3>
                {step.title}: {step.program}
              </h3>
              <p className="small text-grey">{step.duration}</p>
              <p className="mt-2">{step.description}</p>
              <p className="mt-2">
                <SmartLink href={step.link} locale={locale} className="link">
                  {pathway.cta}
                </SmartLink>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap section" id="publications">
        <h2>{publications.title}</h2>
        <p className="mt-4">{publications.subtitle}</p>
        <p className="small mt-1">
          <strong>Aa</strong> {publications.baishAuthor}
        </p>
        {groupByYear(publications.items).map(([year, items]) => (
          <div key={year} className="mt-14 grid gap-x-12 gap-y-4 md:grid-cols-[8rem_minmax(0,1fr)]">
            <h3 className="text-[clamp(2rem,3.7vw,3.4rem)] leading-none">{year}</h3>
            <ul className="rows">
              {items.map((item) => (
                <li key={item.title}>
                  <h4>{item.title}</h4>
                  <p className="small mt-1 max-w-[85ch]">
                    <Authors authors={item.authors} />
                  </p>
                  <p className="small mt-1 text-grey">
                    {item.venue}
                    {item.award && ` · ${item.award}`}
                  </p>
                  <p className="mt-2 max-w-[75ch]">{item.description}</p>
                  {item.links.length > 0 && (
                    <p className="actions mt-2">
                      {item.links.map((link) => (
                        <SmartLink
                          key={link.url}
                          href={link.url}
                          locale={locale}
                          className="link"
                        >
                          {link.label}
                        </SmartLink>
                      ))}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="wrap section split">
        <div className="prose">
          <h2>{involved.title}</h2>
          <p>{involved.description}</p>
        </div>
        <ul className="rows">
          <li>
            <h3>{involved.interest.title}</h3>
            <p className="mt-1">{involved.interest.text}</p>
            <p className="mt-4">
              <SmartLink href="/contact#contact-form" locale={locale} className="button">
                {involved.interest.cta}
              </SmartLink>
            </p>
          </li>
          <li>
            <h3>{involved.call.title}</h3>
            <p className="mt-1">{involved.call.text}</p>
            <p className="actions mt-2">
              <SmartLink href={EITAN_BOOKING_URL} locale={locale} className="link">
                {involved.call.cta}
              </SmartLink>
              <span className="small">{involved.call.specialty}</span>
            </p>
          </li>
        </ul>
      </section>
    </>
  );
}
