# Docs design system

The design reference for the Cendekia docs, built with [Blume](https://useblume.dev). Every value comes from
`theme.css`, `blume.config.ts` and the components in `components/`. If the code and this file disagree, the code wins:
fix this file.

The docs follow the Cendekia design system as the app (`DESIGN.md` in `frzxw/cendekia-web-preview`) and the landing
site (`src/styles/base.css` in `cendekia-app/website`) apply it, tuned for long reading.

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
| `--page` | `#ffffff` | `#0f1115` | Page background |
| `--tile` | `#f5f6f9` | `#161920` | Tiles, panels, code, search field |
| `--tile2` | `#eef0f5` | `#1c2028` | Hover fills, icon tiles, active sidebar link |
| `--line` | `#e7e9ef` | `#262a33` | Borders and dividers |
| `--line2` | `#dadde5` | `#323743` | Hover edges |
| `--fg` | `#121722` | `#e4e7ed` | Headings and body |
| `--mfg` | `#5b6272` | `#9ca3b1` | Lead paragraph, secondary copy |
| `--faint` | `#646b7a` | `#858d9c` | Labels, breadcrumbs, captions |
| `--pri` | `#2453e6` | `#6a8dff` | Links, focus, active states, the primary button |

Status colours (`--ok #13a35b`, `--bad #e5484d`) always come with words.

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
