# BAISH — Buenos Aires AI Safety Hub

The BAISH website, in English and Spanish: [baish.com.ar](https://baish.com.ar).

Built with Next.js 16, React 19, TypeScript and Tailwind CSS v4, run with
[Bun](https://bun.sh), and deployed on Vercel from `main`.

## Run it

```bash
git clone https://github.com/baisharg/nextbaish
cd nextbaish
bun install
bun dev          # http://localhost:3000
```

No configuration is needed. Two optional variables go in `.env.local`:

| Variable | What it does |
|---|---|
| `LUMA_API_KEY` | Reads events from Luma's official API, with covers and free spots, instead of its public feed |
| `BAISH_COURSE_OPPORTUNITIES_URL` | JSON that says which courses have applications open |

## Change it

| To change | Edit |
|---|---|
| Any text | `app/[locale]/dictionaries/en.json` and `es.json` (both, same keys) |
| Headline numbers | `app/data/impact.ts` |
| The team | `app/data/team.ts`, with roles and bios in the dictionaries |
| Stories, funders, photos, courses | The file of that name in `app/data/` |
| Links to WhatsApp, Instagram and so on | `app/constants/links.ts` |
| Colours, type, shared styles | `app/globals.css` |

Then check it:

```bash
bun test && bun run lint && bunx tsc --noEmit && bun run build
```

[CLAUDE.md](./CLAUDE.md) explains the structure, the design rules and the
drawing on the home page.

## Pages

| Path | Page |
|---|---|
| `/` | Home |
| `/about` | Track record, stories, team, funders |
| `/activities` | Programs: courses, community, events |
| `/activities/fundamentals`, `/workshop`, `/reading` | One activity each |
| `/research` | BAISH Labs, research directions, publications |
| `/resources` | The case for taking AI seriously, and where to read more |
| `/contact` | Form, other ways to reach us, questions |
| `/agentic-coding-workshop` | Materials of the 2025 workshop |
| `/privacy-policy` | Privacy policy |

Each exists under `/en` and `/es`. A path without either goes to the visitor's
language.

## Images and fonts

`bun run generate-favicon`, `generate-og-default`, `optimize-logo` and
`optimize-images` regenerate the image files in `public/`.

The body font is TT Hoves Pro at normal width and slant, with every glyph and
the full weight range. If the source changes, regenerate the web file with
FontTools 4.65.0 and Brotli:

```sh
fonttools varLib.instancer --no-optimize --no-recalc-timestamp public/fonts/tt-hoves-pro/TT-Hoves-Pro-Variable.woff2 wdth=drop slnt=drop -o public/fonts/tt-hoves-pro/TT-Hoves-Pro-Upright.woff2
```

## Contributing

Work on a branch and open a pull request. Use present-tense commit subjects.

Questions: [join the WhatsApp community](https://chat.whatsapp.com/BlgwCkQ8jmpB2ofIxiAi9P).
