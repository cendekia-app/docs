import { defineComponents } from "blume";

// MDX components available on every page without an import. None of them ships JavaScript to the browser.
export default defineComponents({
  layout: {
    Feedback: "./components/layout/Feedback.astro",
    TableOfContents: "./components/layout/TableOfContents.astro",
  },
  mdx: {
    Shot: "./components/Shot.astro",
    Tiles: "./components/Tiles.astro",
    Tile: "./components/Tile.astro",
    Spec: "./components/Spec.astro",
    Term: "./components/Term.astro",
  },
});
