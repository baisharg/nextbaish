import type { Dictionary } from "../dictionaries";

/**
 * What the workshop page shows that is the same in every language. The copy is
 * in the dictionaries under `agenticCodingWorkshop`; each record here uses the
 * dictionary's keys, and its order is the order on the page.
 */
type Workshop = Dictionary["agenticCodingWorkshop"];
type Resources = Workshop["resources"];

export const WORKSHOP_WHATSAPP_URL = "https://chat.whatsapp.com/IpVPWqa5gcM9ePJRgTMUPM";
export const Y_HAT_URL = "https://www.instagram.com/somos.yhat/";
export const WORKSHOP_REPO_URL = "https://github.com/baisharg/Workshop-Vibe-Coding";

/** Anchors keep the Spanish names they were first shared with */
export const JUMPS = [
  ["overview", "#overview"],
  ["problem", "#problema"],
  ["solution", "#solucion"],
  ["agents", "#agentes"],
  ["planning", "#planning"],
  ["development", "#development"],
  ["resources", "#recursos"],
] as const satisfies [keyof Workshop["nav"], `#${string}`][];

export const PROBLEM_SOURCES: Record<keyof Workshop["problem"]["cards"], string> = {
  contextDegradation: "https://abanteai.github.io/LoCoDiff-bench/",
  lackOfLongTermMemory:
    "https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/",
};

export const AGENT_COMMANDS: Record<keyof Workshop["agents"], string> = {
  businessAnalyst: "/analyst *create-project-brief",
  productManager: "/pm *create-prd",
  architect: "/architect *create-full-stack-architecture",
  uxExpert: "/ux-expert *create-front-end-spec",
  productOwner: "/po *shard-doc",
  scrumMaster: "/sm *draft",
  developer: "/dev *develop-story",
  qa: "/qa *review",
};

export const SYNTAX_EXAMPLES: Record<
  keyof Workshop["commands"]["syntax"]["blocks"],
  string[]
> = {
  claudeOpencode: [
    "/pm *create-prd here's some rough notes @notes.md",
    "/architect *create-full-stack-architecture @prd.md",
    "/dev *develop-story @docs/stories/1.1.md",
  ],
  cursorWindsurf: [
    "@PM Create PRD, here's some notes @notes.md",
    "@architect Design the system architecture, here's the @prd.md",
    "@dev *develop @docs/stories/1.1.md",
  ],
};

export const PLANNING_COMMANDS: Record<keyof Workshop["planning"]["steps"], string[]> = {
  pmPrdCreation: ["/pm *create-prd"],
  architectDesign: ["/architect *create-full-stack-architecture"],
  poChecklist: ["/po *execute-checklist-po"],
  poSharding: ["/po *shard-doc docs/prd.md", "/po *shard-doc docs/architecture.md"],
};

export const DEVELOPMENT_COMMANDS: Record<
  keyof Workshop["development"]["steps"],
  string[]
> = {
  smReviewNotes: ["/sm *review-notes @docs/stories/1.0.md"],
  smDraftNextStory: ["/sm *draft story 1.1"],
  poValidateDraft: ["/po *validate story @docs/stories/1.1.md"],
  devImplementation: ["/dev *develop-story @docs/stories/1.1.md"],
  qaReview: ["/qa *review @docs/stories/1.1.md"],
  devFixes: ["/dev Fix the issues from QA review @docs/stories/1.1.md"],
  markDone: [],
};

export const QUICK_START_COMMANDS = [
  `git clone ${WORKSHOP_REPO_URL}`,
  "cd Workshop-Vibe-Coding",
  "./setup.sh",
];

export const LEARNING_LINKS: Record<keyof Resources["learning"], string> = {
  bmadRepository: "https://github.com/bmad-code-org/bmad-method/",
  bmadMasterclass: "https://youtu.be/LorEJPrALcg",
};

export const PLAN_LINKS: Record<keyof Resources["plans"], string> = {
  zaiPlan: "https://z.ai/subscribe",
  claudeMax: "https://www.claude.com/product/claude-code",
  githubStudent: "https://education.github.com/pack",
};

export const OPENCODE_INSTALL_COMMAND = "curl -fsSL https://opencode.ai/install | bash";
export const CLI_LINKS: Record<keyof Resources["cli"], string> = {
  openCode: "https://opencode.ai/",
  droidCli: "https://docs.factory.ai/cli/getting-started/overview",
};

export const BMAD_INSTALL_COMMAND = "npx bmad-method install";
export const MCP_DIRECTORY_URL = "https://smithery.ai/";
