# Cendekia docs

The user documentation for [Cendekia](https://cendekia.app), the school administration platform, written in Bahasa
Indonesia. Built with [Blume](https://useblume.dev), an Astro 7 docs framework, so it shares its stack with the Cendekia
landing site (`cendekia-app/website`) and runs on a Cloudflare Worker.

## Develop

```sh
nvm use          # Node 24
npm ci
npm run dev      # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build for Cloudflare Workers (`dist/client` assets, `dist/server` Worker) |
| `npm run check` | `blume doctor` (config and content) and `blume check` (types) |
| `npm run validate` | Internal links, anchors and assets |

## Layout

```text
content/            guides: MDX pages and a meta.ts per folder (title and order)
components/         MDX components, all static .astro files
public/brand/       the Cendekia toga mark (currentColor SVG)
public/screens/     screenshots of the app, light and dark WebP, made by tools/screens
tools/screens/      screenshot list and capture script
server/             the /feedback endpoint and the Astro integration that mounts it
migrations/         D1 schema of the feedback table
components.ts       registers the components, so pages use them without an import
blume.config.ts     site, theme, language, header, footer, agents, feedback, deployment
wrangler.jsonc      the Worker: name, compatibility and the D1 binding
theme.css           tokens and component styles (see DESIGN.md)
```

## Writing a page

Add an `.mdx` file under `content/` with `title`, `description` and a Lucide `icon` in its frontmatter, and list it in
the folder's `meta.ts`. Blume's built-ins (`<Steps>`, `<Tabs>`, `:::note`, `:::warning` and the rest) and the components
in `components.ts` (`<Shot>`, `<Tiles>`, `<Tile>`, `<Spec>`, `<Term>`) need no import. Which kind of page to write,
where it goes and how to word it is in [WRITING.md](WRITING.md); the look is in [DESIGN.md](DESIGN.md).

Pages are written in Bahasa Indonesia for school staff and parents: say what the reader will see and do, explain a term
the first time it appears, and name buttons and pages exactly as the app shows them. Product facts come from the
platform and its specs; a value that is not known is left out, not guessed. Prices stay on the landing site.

## Screenshots

Every screenshot is listed in `tools/screens/screens.json`: which person is signed in, which page opens, what to click,
and which part of the page to keep. `npm run screens` opens the app, takes each one in light and dark, and writes
`public/screens/<id>.webp` and `<id>-dark.webp`. A page shows one with `<Shot id="<id>" alt="..." />`, which switches
to the dark image with the theme.

```sh
npx playwright install chromium
npm run screens -- --base http://127.0.0.1:4173/          # all
npm run screens -- --base http://127.0.0.1:4173/ --only tasks,ledger
```

The app has to run with its sample data at `--base`. When a label or page moves in a release, the script names the
screenshots it could not take and exits with an error.

## Feedback

Every page ends with Blume's page feedback. A small script (the `feedbackBridge` in `blume.config.ts`) sends each
answer to `POST /feedback`, which stores it in the D1 database `cendekia-docs-feedback`: the event, the answer, the page
path, the comment and the country. No IP address or cookie is stored.

## For agents

The site publishes `llms.txt`, `llms-full.txt`, a Markdown copy of every page and an MCP server at `/mcp`.

## Deploy

A Cloudflare Worker serves the site at <https://docs.cendekia.app>, a Custom Domain on the `cendekia.app` zone. The
**deploy** workflow deploys `main` with `wrangler deploy` and uploads each pull request as a preview version with its
own URL. Before the build it finds the `cendekia-docs-feedback` D1 database, creates it on the first deploy, and writes
its id into `wrangler.jsonc` (the committed id is a placeholder); then it applies the D1 migrations.

It needs, in the repository settings:

- `CLOUDFLARE_API_TOKEN` secret: an account API token with Workers Scripts Edit, D1 Edit and Account Settings Read on
  the account, and Workers Routes Edit on the `cendekia.app` zone.
- `CLOUDFLARE_ACCOUNT_ID` variable: the account that holds the `cendekia.app` zone.
