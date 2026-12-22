# CLAUDE.md

Guidance for agents working in this repository: the BAISH (Buenos Aires AI
Safety Hub) website, in English and Spanish, at baish.com.ar.

Next.js 16 (App Router, Turbopack), React 19 with the React Compiler, strict
TypeScript, Tailwind CSS v4, Bun. Hosted on Vercel; `main` deploys.

## Commands

| Command | What it does |
|---|---|
| `bun dev` | Dev server at http://localhost:3000 |
| `bun run build`, `bun start` | Production build, and serving it |
| `bunx tsc --noEmit` | Type check |
| `bun run lint` (`lint:fix`) | ESLint; keep it at 0 errors and 0 warnings |
| `bun test` | Unit tests, beside the code as `*.test.ts` |
| `bun run analyze` | Bundle report in `.next/analyze/` |

Before a PR, run the build, type check, lint and tests. CI builds the site and runs Lighthouse
on `/en` and `/en/resources`. It fails on mobile accessibility under 0.9,
layout shift over 0.1, or desktop LCP over 2.5 s.

## Where things live

```
app/
├── [locale]/
│   ├── layout.tsx            Fonts, announcement, header, <main>, footer
│   ├── page.tsx              Home
│   ├── about, activities, research, resources, contact, privacy-policy,
│   │   agentic-coding-workshop    One page.tsx each
│   ├── activities/{fundamentals,workshop,reading}   Pages of single activities
│   ├── *.module.css          Styles only that page needs, beside it
│   ├── dictionaries.ts       getDictionary(), the Dictionary type
│   └── dictionaries/{en,es}.json   All the copy
├── components/               One component per file, its CSS module beside it
│   └── futures/              The drawing (see below)
├── data/                     Facts that are the same in every language
├── constants/links.ts        URLs used in more than one place
├── utils/                    locale.ts (paths), seo.ts (metadata), bio-links.tsx
└── globals.css               Tokens, element defaults, shared classes
proxy.ts                      Sends /about to /en/about or /es/about
```

The layout renders `<main>`, the header and the footer; pages render only what
goes inside. `/activities` is called "Programs" on the site.

## Copy

- Every string a visitor reads is in `dictionaries/en.json` and `es.json`,
  with the same keys in the same order. `dictionaries.test.ts` checks it.
- Never choose text by locale in code (`locale === "en" ? … : …`).
- Spanish is rioplatense: "sumate", "escribinos", "podés".
- Server components call `getDictionary(locale)`. Pass a client component only
  the strings it uses: a whole dictionary would ship every page's copy.
- Numbers such as "400+ members" live once in `data/impact.ts`. Copy refers to
  them as `{communityMembers}` and goes through `fillImpact(text, locale)`.
- Copy describes real people and programs. Don't invent facts, dates or
  statuses; ask.

## Data

| File | Holds | Copy that goes with it |
|---|---|---|
| `team.ts` | People, groups, photos, links | `about.team.roles[id]`, `about.team.bios[id]` |
| `stories.ts` | Member stories and their paths | `about.impact.stories[id]` |
| `funders.ts` | Funders, logos, links | `about.support[id]` |
| `photos.ts` | Event photos | `photos[id]` (the alt text) |
| `impact.ts` | Headline numbers | `impactLabels` |
| `course-opportunities.ts` | Courses, their forms and status | `courses.items[id]` |
| `luma.ts`, `calendar-feed.ts` | Events from the Luma calendar | `activities.events` |

Ids are typed from the English dictionary, so adding a person or photo without
its copy fails the type check.

**Course status.** `BAISH_COURSE_OPPORTUNITIES_URL` can point at JSON that
overrides the status of each course; without it every course is `eoi_open`.
While any course is `applications_open`, a bar shows above every page, and that
course gets a solid button. The rest of the time courses only offer "Notify
me", as a plain link. To see the open state locally, serve
`[{"id":"technical-ai-safety-course","status":"applications_open"}]` and set the
variable to its URL.

**Events.** `LUMA_API_KEY` selects Luma's official API. Without it the site
reads the calendar's public feed, which has no covers or free spots. On any
failure the list is empty and the page says nothing is scheduled.

## Design

The rule behind the design: **a line appears only where it shows a possible
future.** Everything else is type and photos on flat lavender.

- Two typefaces: Source Serif 4 for headings, figures and quotes, TT Hoves Pro
  for the rest. No monospace, except for commands on the coding workshop page.
- Ink on lavender. Violet is for links. The bright colours belong to the
  drawing, where they mean a future that goes well.
- No small labels above headings, no cards, shadows, gradients or glass. Lists
  are rows between thin rules. `bg-tint` marks the one block that stands out.
- One solid button per view, for the main action. Other actions are `.link`.
- No scroll-triggered animation. Pages change with a view transition.

`globals.css` has three parts: tokens in `@theme` (each colour is also a
utility: `text-ink`, `bg-tint`, `border-rule`), element defaults, and the shared
classes. Before writing CSS, look for the class there: `.wrap`, `.section`,
`.split`, `.rows`, `.ledger`, `.lede`, `.small`, `.prose`, `.bullets`, `.link`,
`.button`, `.actions`, `.photo`. One-off spacing is a Tailwind utility. Anything
bigger that one page needs is a CSS module beside it. One column becomes several
at 701px (`md:`).

Check pages at 1440, 390 and 360px, in Spanish too: its words are longer.

### The futures drawing

`<Futures scene="…" />` draws one line, the past, running into a button and
splitting into many futures. Those that go badly fall, lose their colour and
flatten; those that go well rise. Home opens with 3 of 88 rising and closes
with 30; Resources shows 12.

| File | Job |
|---|---|
| `scenes.ts` | The scenes: how many lines, how many rise, where they fit |
| `model.ts` | The maths of a line; pure and tested |
| `color.ts` | Palette and seeded randomness |
| `paint.ts` | Draws lines on the two canvases |
| `animate.ts` | Frames, resizing, hover, pausing off screen |
| `futures.tsx` | The component |

The section around it needs `position: relative` and marks its elements:
`data-futures-now` is the button the past runs into (required),
`data-futures-clear` is text the falling lines must not cross, and
`data-futures-lift` on a link makes hovering it turn lines upwards.

It is cheap because settled lines sit on one canvas that redraws 12 times a
second and only the turning ones redraw faster. Keep it that way: gradients
cost about four times a plain stroke, so falling lines are plain strokes with
one grey wash over them. With reduced motion it draws once.

## Conventions

- Server components by default; `"use client"` only for state or browser APIs.
- The React Compiler memoizes. Don't add `memo`, `useMemo` or `useCallback`.
- `SmartLink` for links: it adds the locale, and opens external ones in a new
  tab. `Photo` for event photos, `MemberCard` for people.
- Each page exports `generateMetadata` through `pageMetadata(key, locale)`.
  Titles, descriptions and paths are in `utils/seo.ts`. A new page also goes in
  `sitemap.ts`.
- Position things that are measured in the browser with `transform`. Moving
  them with `top` or `margin` counts as layout shift.
- Ids on sections are linked from outside (`/activities#agi-strategy`,
  `/contact#press`). Don't rename them.
- `console.log` is removed from production builds; use `console.warn` or
  `console.error`.
- Two-space indentation. Prefix unused variables with `_`.

## Git

- Present-tense commit subjects ("Add events carousel component"), one concern
  per commit.
- A PR explains why, what changed, and how it was checked.
- Secrets go in `.env.local`, which is not checked in.

## Other documents

`README.md` is the short version for people. `docs/` and
`WEBSITE_IMPROVEMENTS_PLAN.md` hold dated reviews and plans of earlier versions
of the site; they don't describe this one.
