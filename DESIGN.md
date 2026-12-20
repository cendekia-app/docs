# Docs design system

The design reference for the Cendekia docs, built with [Blume](https://useblume.dev). Every value comes from
`theme.css`, `blume.config.ts` and the components in `components/`. If the code and this file disagree, the code wins:
fix this file.

Colours come from the Cendekia app, the source for every Cendekia surface: `packages/ui/src/styles/globals.css` in
`cendekia-app/platform`, light (`:root`) and dark (`.dark`). The landing site follows the same values. The docs use
them as they are, tuned only for long reading.

---

## 1. Overview

- **A quiet ledger.** White pages, one blue ink for anything you can press, nothing competing with the text.
- **White base, grey tiles.** Light by default, with a matching dark mode and a toggle in the header.
- **One accent.** Brand Blue marks links in focus, the active outline segment, the primary button and icon tiles.
- **Flat with a hairline.** Cards are drawn with a 1 px line; no shadows on cards, no glows, no gradients.
- **Static and light.** Pages are static HTML; no component ships JavaScript.

---

## 2. Colour

Defined at the top of `theme.css` with `light-dark()`, and mapped onto Blume's `--blume-*` tokens. The older names
(`--canvas`, `--surface`, `--edge`, `--text`, `--accent`) are aliases, so the component styles read the same tokens.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--page` | `#ffffff` | `#141417` | Page background (app `--background`) |
| `--tile` | `#f1f1f4` | `#1f1f23` | Tiles, panels, code, search field (app `--muted`) |
| `--tile2` | `#ededef` | `#232327` | Hover fills, icon tiles, active sidebar link (app `--chart-bar`) |
| `--line` | `#e8e8ec` | `#26262b` | Borders and dividers (app `--border`) |
| `--line2` | `#d9d9df` | `#34343a` | Hover edges (app `--border-strong`) |
| `--fg` | `#18181b` | `#f4f4f5` | Headings and body (app `--foreground`) |
| `--mfg` | `#5f5f68` | `#a1a1aa` | Lead paragraph, secondary copy (app `--muted-foreground`) |
| `--faint` | `#68686f` | `#90909a` | Labels, breadcrumbs, captions (app `--faint-foreground`) |
| `--pri` | `#2453e6` | `#3a68f2` | Focus, active states, the primary button (app `--primary`) |
| `--pri-text` | `#2453e6` | `#7b9cff` | Links and icons in blue, readable on dark (app `--ring` in dark) |

Status colours (`--ok` #13a35b / #2fbf71, `--bad` #e5484d / #f2555a, as the app `--success` and `--danger`) always
come with words.

---

## 3. Typography

- Plus Jakarta Sans for headings, interface and prose; JetBrains Mono only for code.
- Figures use tabular numbers, never a monospace face. Rupiah is written `Rp1.250.000`, times `10.12 WIB`.
- Sizes and spacing follow Blume's prose defaults; headings are weight 600 or more with negative tracking.

---

## 4. Layout

- Blume's three columns on desktop: sidebar, article, "On this page" with the page feedback below it.
- Header: the toga mark and "cendekia" wordmark, then "Dokumentasi"; search; theme toggle; a link to the landing site and
  **Masuk**, the one blue button.
- Sidebar groups are folders with a `meta.ts` (title, order, page order).

---

## 5. Shape

| Radius | Use |
| --- | --- |
| 8 px | Sidebar links and small controls |
| 12 px (`--r-row`) | Icon tiles, rows, inner media |
| 20 px (`--r-card`) | Tiles, panels and cards |
| 999 px | Buttons, search, pills |

---

## 6. Components

- **Tiles (`.cd-tile`):** a 32 px icon tile on `--tile2` with a blue icon, a title, a line of text and an arrow on
  hover.
- **Panels (`.cd-panel`):** figures with a header row and a caption.
- **Spec list (`.cd-spec`)** and **glossary terms (`.cd-term`)**.
- **Screenshots (`<Shot>`):** WebP from `public/screens/`, synthetic data only, always with `alt` text.
- Blume's `<Steps>`, `<Tabs>` and `:::note` / `:::warning` callouts, themed by the tokens. FAQ answers are `<details>`
  under `##` headings.

---

## 7. Motion

Transitions are short (around .2 to .3 s) and only change colour, edge or a 1 px lift on the primary button.

---

## 8. Writing

- Bahasa Indonesia, short plain sentences, one idea per paragraph, sentence-case headings.
- Use the app's own nouns (setoran, serah terima, tutup kas, keperluan, PIN wali). No hype, no emoji, no dashes as
  punctuation.
- Name each page and button exactly as the app shows it. Prices stay on the landing site.

---

## 9. Do and don't

### Do

- Reuse `.cd-*` components in MDX instead of inline styles.
- Keep headings in order (h1, h2, h3).

### Don't

- Add shadows to cards, glows, decorative gradients or background patterns.
- Use blue for anything except links, focus, active states and the primary button.
