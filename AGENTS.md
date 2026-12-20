# AGENTS.md

The user documentation for Cendekia, built with Blume, in Bahasa Indonesia. `CLAUDE.md` only imports this file; read
[README.md](README.md) for the layout and [DESIGN.md](DESIGN.md) for the look.

- Blume's own docs ship inside the package: `node_modules/blume/docs/` and `node_modules/blume/skills/`. Read the page
  for the feature you touch before changing `blume.config.ts`, `meta.ts` or frontmatter, which is strictly validated.
- Product facts come from the Cendekia platform and its specs. Docs describe what ships; a value that is not known is
  left out, not guessed. Labels are quoted exactly as the app shows them, and prices stay on the landing site.
- The look follows the Cendekia design system as the app (`DESIGN.md` in cendekia-web-preview) and the landing site
  (`src/styles/base.css` in cendekia-app/website) apply it. Change tokens there first, then here.
- Screenshots in `public/screens/` use synthetic data only; every one has a real `alt` text.
- Components are static `.astro` files; add a React island only when a page needs interaction.
- The Worker (`wrangler.jsonc`, `server/`, `migrations/`) is deployed by the deploy workflow; a migration only adds.
- Done when `npm run check`, `npm run validate` and `npm run build` pass, and markdownlint passes on the Markdown files
  at the root.
