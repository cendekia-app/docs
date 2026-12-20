import { cloudflare as cloudflareAnalytics, script } from "blume/analytics";
import { defineConfig } from "blume";
import { cloudflare } from "blume/deploy";
import { docsRoutes } from "./server/integration.ts";

// The docs host is not decided yet; this value is a placeholder until it is.
const site = "https://docs.cendekia.app";
const website = "https://cendekia.app";
const app = "https://login.cendekia.app/";

// The Web Analytics site token is public (it ships in every page); without one, only the feedback bridge loads.
const webAnalyticsToken = process.env.CF_WEB_ANALYTICS_TOKEN;

// Sends each "Was this helpful?" answer, and the comment after it, to the docs' own /feedback endpoint (D1).
// Blume dispatches `blume:track` for every analytics event; only the two feedback events leave the page.
const feedbackBridge = `addEventListener("blume:track",function(e){var d=e.detail||{};if(d.event!=="feedback"&&d.event!=="feedback_comment")return;var p=d.props||{};var body=JSON.stringify({event:d.event,helpful:p.helpful,path:p.path,comment:p.comment});try{if(!navigator.sendBeacon("/feedback",new Blob([body],{type:"application/json"})))throw 0}catch(_){fetch("/feedback",{method:"POST",headers:{"content-type":"application/json"},body:body,keepalive:true})}});`;

export default defineConfig({
  title: "Panduan Cendekia",
  description:
    "Panduan memakai Cendekia, platform administrasi sekolah: tabungan murid, data induk, peran, dan modul lainnya.",
  logo: { image: "/brand/cendekia-mark.svg", text: "cendekia" },

  content: { root: "content" },

  // One language: Bahasa Indonesia, so Blume's own interface (search, "On this page", feedback) is in Indonesian too.
  i18n: {
    defaultLocale: "id",
    locales: [{ code: "id", label: "Bahasa Indonesia" }],
  },

  // Cendekia design system: white base with a dark mode, one brand blue, Plus Jakarta Sans (see DESIGN.md).
  theme: {
    mode: "light",
    toggle: true,
    accent: { light: "#2453e6", dark: "#6a8dff" },
    background: { light: "#ffffff", dark: "#0f1115" },
    radius: "lg",
    // The landing's own Plus Jakarta Sans file (latin subset, variable 200 to 800), so both sites use the same font.
    fonts: {
      display: { name: "Plus Jakarta Sans", variants: [{ src: "./fonts/pjs-latin.woff2" }] },
      body: { name: "Plus Jakarta Sans", variants: [{ src: "./fonts/pjs-latin.woff2" }] },
      mono: "jetbrains-mono",
    },
  },

  navigation: {
    sidebar: { display: "group" },
    actions: [{ label: "Situs Cendekia", href: website }],
    cta: { label: "Masuk", href: app },
  },

  agents: {
    llmsTxt: {
      details:
        "Cendekia is a school administration platform for Indonesian schools and foundations (yayasan). These docs are in Bahasa Indonesia and explain how each role uses the app: the savings (tabungan) desk, deposits, withdrawals with the guardian PIN, deductions, cash closing, reports and the master data import.",
    },
    mcp: {
      enabled: true,
      name: "Panduan Cendekia",
      instructions:
        "Search the Cendekia docs before answering questions about the app. Quote the page you used. The docs describe a product that handles students' money: never invent fees, limits or rules; if a page does not say it, say you do not know.",
    },
  },

  ai: { openInChat: ["claude", "chatgpt"] },

  feedback: { comments: false },
  analytics: [
    script({ content: feedbackBridge }),
    ...(webAnalyticsToken ? [cloudflareAnalytics({ token: webAnalyticsToken })] : []),
  ],

  footer: {
    copyright: `© ${new Date().getFullYear()} Cendekia`,
    links: [
      { label: "Situs", href: website },
      { label: "Harga", href: `${website}/harga` },
      { label: "Keamanan", href: `${website}/keamanan` },
      { label: "Tanya jawab", href: `${website}/tanya-jawab` },
    ],
  },

  integrations: [docsRoutes()],

  // A Cloudflare Worker serves the site: the pages, the Markdown twins, the MCP server and the /feedback endpoint.
  deployment: cloudflare({ site }),
});
