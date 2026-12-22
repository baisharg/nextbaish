import type { Metadata } from "next";
import Image from "next/image";
import { BreadcrumbJsonLd, OrganizationJsonLd } from "@/app/components/json-ld";
import { MemberCard } from "@/app/components/member-card";
import { MemberStories } from "@/app/components/member-stories";
import { PageIntro } from "@/app/components/page-intro";
import { Photo } from "@/app/components/photo";
import { SmartLink } from "@/app/components/smart-link";
import { TeamLinksRow } from "@/app/components/team-links";
import { EITAN_BOOKING_URL } from "@/app/constants/links";
import { FUNDERS } from "@/app/data/funders";
import {
  FELLOWSHIP_PLACEMENTS,
  FULL_TIME_ORGS,
  fillImpact,
  impactValue,
} from "@/app/data/impact";
import { SUCCESS_STORIES, withStoryCopy } from "@/app/data/stories";
import { teamByGroup } from "@/app/data/team";
import { PAGE_PATHS, pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";

type Props = { params: Promise<{ locale: string }> };

const LEDGER = [
  "communityMembers",
  "fellowshipPlacements",
  "fullTimeRoles",
  "publications",
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("about", isAppLocale(locale) ? locale : "en");
}

export default async function AboutPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.about;
  const { impact, team, talk, support } = t;
  const fill = (text: string) => fillImpact(text, locale);

  return (
    <>
      <OrganizationJsonLd />
      <BreadcrumbJsonLd
        items={[
          { name: t.breadcrumb.home, url: "" },
          { name: t.breadcrumb.current, url: PAGE_PATHS.about },
        ]}
        locale={locale}
      />

      <PageIntro
        title={t.title}
        jumpsLabel={dict.jumpLinksLabel}
        jumps={[
          { href: "#impact", label: impact.title },
          { href: "#team", label: team.title },
          { href: "#support", label: support.title },
        ]}
      >
        <p>{fill(t.intro)}</p>
        <p className="small">
          {t.founded}
          <br />
          <strong>{t.focusAreas.title}.</strong> {t.focusAreas.items.join(" · ")}
        </p>
      </PageIntro>

      <Photo
        id="baish-team-branding"
        dict={dict}
        sizes="100vw"
        className="mt-[clamp(2.5rem,6vw,5rem)] max-h-[46rem] object-[50%_40%]"
      />

      <section className="wrap section" id="impact">
        <h2>{impact.title}</h2>
        <p className="mt-4">{impact.description}</p>
        <dl className="ledger mt-10">
          {LEDGER.map((key) => (
            <div key={key}>
              <dt>{dict.impactLabels[key]}</dt>
              <dd>{impactValue(key, locale)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-10 md:grid-cols-2">
          <div className="prose">
            <h3>{impact.fullTime.title}</h3>
            <p>{fill(impact.fullTime.description)}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {FULL_TIME_ORGS.map((org) => (
                <li key={org.name}>
                  <SmartLink href={org.url} locale={locale} className="link">
                    {org.name}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="prose">
            <h3>{impact.fellowships.title}</h3>
            <p>{fill(impact.fellowships.description)}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {FELLOWSHIP_PLACEMENTS.map((program) => (
                <li key={program.name}>
                  {program.name} <strong>{program.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
          {[impact.research, impact.courses, impact.community].map((block) => (
            <div key={block.title} className="prose">
              <h3>{block.title}</h3>
              <ul className="bullets">
                {block.items.map((item) => (
                  <li key={item}>{fill(item)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h2 className="mt-[calc(var(--gap)*0.75)] mb-10">{impact.storiesTitle}</h2>
        <MemberStories
          stories={withStoryCopy(SUCCESS_STORIES, impact.stories)}
          glossary={impact.glossary}
          roles={team.roles}
        />
      </section>

      <section className="wrap section" id="team">
        <h2>{team.title}</h2>

        <h3 className="mt-10">{team.leadsTitle}</h3>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
          {teamByGroup("leads").map((member) => (
            <MemberCard key={member.id} member={member} role={team.roles[member.id]}>
              {member.id in team.bios && (
                <p className="small mt-1">
                  <SmartLink href="/research#labs" locale={locale} className="link">
                    {team.readBio}
                  </SmartLink>
                </p>
              )}
            </MemberCard>
          ))}
        </ul>

        <div className="split mt-16 bg-tint p-[clamp(1.5rem,4vw,3rem)]" id="get-in-touch">
          {/* Older links point at #book-a-call */}
          <h3 id="book-a-call">{talk.title}</h3>
          <div className="prose">
            <p>{talk.text}</p>
            <p className="actions">
              <SmartLink href="/contact#contact-form" locale={locale} className="button">
                {talk.cta}
              </SmartLink>
              <SmartLink href={EITAN_BOOKING_URL} locale={locale} className="link">
                {talk.call}
              </SmartLink>
            </p>
          </div>
        </div>

        <h3 className="mt-16">{team.teamTitle}</h3>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
          {teamByGroup("team").map((member) => (
            <MemberCard key={member.id} member={member} role={team.roles[member.id]} />
          ))}
        </ul>

        <h3 className="mt-16">{team.advisorsTitle}</h3>
        <ul className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-3">
          {teamByGroup("advisors").map((member) => (
            <li key={member.id}>
              <h4>{member.name}</h4>
              <p className="small mt-1">{team.roles[member.id]}</p>
              <TeamLinksRow name={member.name} links={member.links} />
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section split" id="support">
        <div className="prose">
          <h2>{support.title}</h2>
          <p>{support.description}</p>
        </div>
        <ul className="rows">
          {FUNDERS.map((funder) => {
            const copy = support[funder.id];
            return (
              <li key={funder.id}>
                <h3>
                  {funder.logo ? (
                    <Image
                      src={funder.logo.src}
                      alt={copy.name}
                      width={funder.logo.width}
                      height={funder.logo.height}
                      className="h-9 w-auto"
                    />
                  ) : (
                    copy.name
                  )}
                </h3>
                <p className="small text-grey">{copy.program}</p>
                <p className="mt-2">{copy.description}</p>
                <p className="actions mt-2">
                  {funder.links.map((link) => (
                    <SmartLink key={link.url} href={link.url} locale={locale} className="link">
                      {"label" in link ? link.label : support[link.labelKey]}
                    </SmartLink>
                  ))}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
