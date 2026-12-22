import type { Metadata } from "next";
import { PageIntro } from "@/app/components/page-intro";
import { SmartLink } from "@/app/components/smart-link";
import { pageMetadata } from "@/app/utils/seo";
import { isAppLocale, type AppLocale } from "@/i18n.config";
import { getDictionary } from "../dictionaries";
import {
  AGENT_COMMANDS,
  BMAD_INSTALL_COMMAND,
  CLI_LINKS,
  DEVELOPMENT_COMMANDS,
  JUMPS,
  LEARNING_LINKS,
  MCP_DIRECTORY_URL,
  OPENCODE_INSTALL_COMMAND,
  PLANNING_COMMANDS,
  PLAN_LINKS,
  PROBLEM_SOURCES,
  QUICK_START_COMMANDS,
  SYNTAX_EXAMPLES,
  WORKSHOP_REPO_URL,
  WORKSHOP_WHATSAPP_URL,
  Y_HAT_URL,
} from "./links-and-commands";
import {
  Bullets,
  ClosingLists,
  Columns,
  Commands,
  Entry,
  Steps,
  WorkshopSection,
} from "./parts";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("agenticCodingWorkshop", isAppLocale(locale) ? locale : "en");
}

const keysOf = <Key extends string>(record: Record<Key, unknown>) =>
  Object.keys(record) as Key[];

export default async function AgenticCodingWorkshopPage({ params }: Props) {
  const { locale: param } = await params;
  const locale: AppLocale = isAppLocale(param) ? param : "en";
  const dict = await getDictionary(locale);
  const t = dict.agenticCodingWorkshop;
  const { hero, problem, solution, commands, planning, development, resources } = t;
  const { tip } = commands.switch;
  const { openCode, droidCli } = resources.cli;
  const { installBmad, recommendedMcps } = resources.setup;

  return (
    <>
      <PageIntro
        title={hero.title}
        jumpsLabel={dict.jumpLinksLabel}
        jumps={JUMPS.map(([key, href]) => ({ href, label: t.nav[key] }))}
      >
        <p>{hero.tagline}</p>
      </PageIntro>

      <section id="overview" className="wrap split mt-[clamp(3rem,6vw,5rem)]">
        <div className="prose">
          <p className="text-ink">{hero.eventDetails}</p>
          <p>{hero.note}</p>
        </div>
        <div className="prose">
          <p>{hero.whatsapp}</p>
          <div className="actions">
            <a href="#workshop-repo" className="button">
              {hero.buttons.startNow}
            </a>
            <SmartLink href={WORKSHOP_WHATSAPP_URL} locale={locale} className="link">
              {hero.buttons.joinWhatsapp}
            </SmartLink>
            <a href="#recursos" className="link">
              {hero.buttons.viewResources}
            </a>
            <SmartLink href={Y_HAT_URL} locale={locale} className="link">
              {hero.buttons.yHat}
            </SmartLink>
          </div>
        </div>
      </section>

      <WorkshopSection id="problema" title={problem.title} intro={[problem.description]}>
        <Columns>
          {keysOf(PROBLEM_SOURCES).map((key) => {
            const card = problem.cards[key];
            return (
              <Entry
                key={key}
                title={card.title}
                text={card.description}
                bullets={card.details}
                link={{
                  label: `${problem.sourcePrefix} ${card.sourceLabel}`,
                  href: PROBLEM_SOURCES[key],
                }}
              >
                <p className="text-ink">{card.highlight}</p>
              </Entry>
            );
          })}
        </Columns>
      </WorkshopSection>

      <WorkshopSection
        id="solucion"
        title={solution.title}
        intro={[solution.description, solution.description2]}
      >
        <Columns>
          {Object.values(solution.cards).map((card) => (
            <Entry key={card.title} title={card.title} text={card.description}>
              <p className="text-ink">{card.outcome}</p>
            </Entry>
          ))}
        </Columns>
        <div className="split mt-16">
          <h3>{solution.calloutTitle}</h3>
          <div className="rows">
            {Object.values(solution.reasons).map((reason) => (
              <div key={reason.title} className="prose">
                <h4>{reason.title}</h4>
                <p>{reason.description}</p>
              </div>
            ))}
          </div>
        </div>
      </WorkshopSection>

      <WorkshopSection
        id="agentes"
        title={t.agentsSection.title}
        intro={[t.agentsSection.description]}
      >
        <ul className="rows mt-12">
          {keysOf(AGENT_COMMANDS).map((key) => {
            const agent = t.agents[key];
            return (
              <li key={key} className="split !py-8">
                <div>
                  <h3>{agent.name}</h3>
                  <p className="small mt-1">{agent.role}</p>
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                  <p>{agent.description}</p>
                  <Commands lines={[AGENT_COMMANDS[key]]} />
                  <p>
                    <strong>{t.agentsSection.artifactsLabel}:</strong>{" "}
                    {agent.artifacts.join(" · ")}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </WorkshopSection>

      <WorkshopSection id="commands" title={commands.title} intro={[commands.description]}>
        <div className="split mt-12">
          <div className="prose">
            <h3>{commands.syntax.title}</h3>
            <p>{commands.syntax.description}</p>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            {keysOf(SYNTAX_EXAMPLES).map((key) => (
              <div key={key} className="flex min-w-0 flex-col gap-3">
                <h4>{commands.syntax.blocks[key].heading}</h4>
                <Commands lines={SYNTAX_EXAMPLES[key]} />
              </div>
            ))}
          </div>
        </div>
        <div className="split mt-16">
          <div className="prose">
            <h3>{commands.switch.title}</h3>
            <p>{commands.switch.description}</p>
          </div>
          <div className="prose">
            <ol className="list-decimal space-y-2 pl-5">
              {commands.switch.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              <strong>{tip.prefix}</strong> {tip.beforeDocs}{" "}
              <code className="font-mono text-[0.9em]">docs/</code> {tip.beforeExample}{" "}
              <code className="font-mono text-[0.9em]">docs/epics/epic-2-dashboard.md</code>
              {tip.afterExample}
            </p>
          </div>
        </div>
      </WorkshopSection>

      <WorkshopSection id="planning" title={planning.title} intro={[planning.description]}>
        <Steps steps={planning.steps} commands={PLANNING_COMMANDS} />
        <ClosingLists
          lists={[
            { title: planning.optionalAgentsTitle, items: planning.optionalAgents },
            {
              title: planning.summaryTitle,
              items: planning.summaryPoints,
              note: planning.summaryNote,
            },
          ]}
        />
      </WorkshopSection>

      <WorkshopSection
        id="development"
        title={development.title}
        intro={[development.description]}
      >
        <Steps steps={development.steps} commands={DEVELOPMENT_COMMANDS} />
        <p className="lede mt-8 text-ink">{development.loopReminder}</p>
        <ClosingLists
          lists={[
            { title: development.notesTitle, items: development.notes },
            { title: development.advantagesTitle, items: development.advantagesPoints },
          ]}
        />
      </WorkshopSection>

      <WorkshopSection
        id="recursos"
        title={resources.title}
        intro={[resources.description]}
      >
        <div
          id="workshop-repo"
          className="split mt-12 bg-tint p-[clamp(1.5rem,3.5vw,3rem)]"
        >
          <div className="prose">
            <h3>{resources.quickStart.title}</h3>
            <p>{resources.quickStart.description}</p>
            <p>
              <SmartLink href={WORKSHOP_REPO_URL} locale={locale} className="link break-words">
                {resources.quickStart.linkLabel}
              </SmartLink>
            </p>
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <Commands lines={QUICK_START_COMMANDS} />
            <p>{resources.quickStart.note}</p>
            <Bullets items={resources.quickStart.bullets} />
          </div>
        </div>

        <ResourceGroup title={resources.toolingTitle}>
          {Object.values(resources.toolOptions).map((tool) => (
            <Entry
              key={tool.title}
              title={tool.title}
              text={tool.highlight}
              bullets={tool.bullets}
              note={"note" in tool ? tool.note : undefined}
            />
          ))}
        </ResourceGroup>

        <ResourceGroup title={resources.learningTitle}>
          {keysOf(LEARNING_LINKS).map((key) => {
            const { title, description, bullets, linkLabel } = resources.learning[key];
            return (
              <Entry
                key={key}
                title={title}
                text={description}
                bullets={bullets}
                link={{ label: linkLabel, href: LEARNING_LINKS[key] }}
              />
            );
          })}
        </ResourceGroup>

        <ResourceGroup title={resources.plansTitle}>
          {keysOf(PLAN_LINKS).map((key) => {
            const { title, highlight, bullets, linkLabel } = resources.plans[key];
            return (
              <Entry
                key={key}
                title={title}
                text={highlight}
                bullets={bullets}
                link={{ label: linkLabel, href: PLAN_LINKS[key] }}
              />
            );
          })}
        </ResourceGroup>

        <ResourceGroup title={resources.cliTitle}>
          {[
            { tool: openCode, href: CLI_LINKS.openCode, install: OPENCODE_INSTALL_COMMAND },
            { tool: droidCli, href: CLI_LINKS.droidCli, install: undefined },
          ].map(({ tool, href, install }) => (
            <Entry
              key={tool.title}
              title={tool.title}
              text={tool.description}
              bullets={tool.bullets}
              link={{ label: tool.linkLabel, href }}
              note={tool.note}
            >
              {install && (
                <>
                  <p>
                    <strong>{resources.cliInstallLabel}</strong>
                  </p>
                  <Commands lines={[install]} />
                </>
              )}
              <p>
                <strong>{resources.cliSetupLabel}</strong>
              </p>
              <ol className="list-decimal space-y-2 pl-5">
                {tool.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </Entry>
          ))}
        </ResourceGroup>

        <ResourceGroup title={resources.setupTitle}>
          <Entry
            title={installBmad.title}
            text={installBmad.description}
            bullets={installBmad.bullets}
          >
            <p>
              <strong>{installBmad.commandLabel}</strong>
            </p>
            <Commands lines={[BMAD_INSTALL_COMMAND]} />
          </Entry>
          <Entry
            title={recommendedMcps.title}
            text={recommendedMcps.description}
            bullets={recommendedMcps.bullets}
            link={{ label: recommendedMcps.linkLabel, href: MCP_DIRECTORY_URL }}
            note={recommendedMcps.note}
          />
        </ResourceGroup>
      </WorkshopSection>
    </>
  );
}

function ResourceGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-16 border-t border-rule pt-8">
      <h3 className="text-[clamp(1.6rem,2.6vw,2.3rem)]">{title}</h3>
      <Columns>{children}</Columns>
    </div>
  );
}
