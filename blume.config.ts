import { cloudflare as cloudflareAnalytics, script } from "blume/analytics";
import { defineConfig } from "blume";
import { cloudflare } from "blume/deploy";
import { docsRoutes } from "./server/integration.ts";

// The docs live at docs.cendekia.app, a Custom Domain on the cendekia.app zone (see wrangler.jsonc).
const site = "https://docs.cendekia.app";
const website = "https://cendekia.app";
const app = "https://login.cendekia.app/";

// The Web Analytics site token is public (it ships in every page); without one, only the feedback bridge loads.
const webAnalyticsToken = process.env.CF_WEB_ANALYTICS_TOKEN;

// Sends each "Was this helpful?" answer, and the comment after it, to the docs' own /feedback endpoint (D1).
// Blume dispatches `blume:track` for every analytics event; only the two feedback events leave the page.
const feedbackBridge = `addEventListener("blume:track",function(e){var d=e.detail||{};if(d.event!=="feedback"&&d.event!=="feedback_comment")return;var p=d.props||{};var body=JSON.stringify({event:d.event,helpful:p.helpful,path:p.path,comment:p.comment});try{if(!navigator.sendBeacon("/feedback",new Blob([body],{type:"application/json"})))throw 0}catch(_){fetch("/feedback",{method:"POST",headers:{"content-type":"application/json"},body:body,keepalive:true})}});`;

export default defineConfig({
  title: "Dokumentasi Cendekia",
  description:
    "Dokumentasi Cendekia, platform administrasi sekolah: tabungan murid, data induk, peran, dan modul lainnya.",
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
    accent: { light: "#2453e6", dark: "#3a68f2" },
    background: { light: "#ffffff", dark: "#141417" },
    radius: "lg",
    // The landing's own Plus Jakarta Sans file (latin subset, variable 200 to 800), so both sites use the same font.
    fonts: {
      display: { name: "Plus Jakarta Sans", variants: [{ src: "./fonts/pjs-latin.woff2" }] },
      body: { name: "Plus Jakarta Sans", variants: [{ src: "./fonts/pjs-latin.woff2" }] },
      mono: "jetbrains-mono",
    },
  },

  navigation: {
    // Role first, then module: each role's group holds every guide that role follows, by module (Modul Utama is the
    // core every school has; Tabungan Siswa is the savings module), in the order of its day. A guide used by several
    // roles is one page listed under each of them. The topic groups below list every page once.
    sidebar: {
      display: "group",
      items: [
        "/",
        {
          label: "Mulai",
          items: ["/mulai/masuk", "/mulai/menu", "/mulai/kotak-tugas", "/mulai/peran", "/mulai/persiapan-sekolah", "/mulai/modul"],
        },
        {
          label: "Bendahara",
          root: "/peran/bendahara",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/alur/satu-hari-tabungan",
                "/tabungan/kas/serah-terima",
                "/tabungan/kas/tutup-kas",
                "/tabungan/setoran/meja",
                "/tabungan/uang-keluar/penarikan",
                "/tabungan/uang-keluar/potongan",
                "/tabungan/uang-keluar/keperluan",
                "/tabungan/uang-keluar/pencairan",
                "/tabungan/rekening-kartu/rekening",
                "/tabungan/rekening-kartu/kartu",
                "/tabungan/pengawasan/laporan",
                "/tabungan/pengawasan/rekonsiliasi",
              ],
            },
          ],
        },
        {
          label: "Teller",
          root: "/peran/teller",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/alur/satu-hari-tabungan",
                "/tabungan/setoran/meja",
                "/tabungan/uang-keluar/penarikan",
                "/tabungan/uang-keluar/potongan",
                "/tabungan/kas/serah-terima",
                "/tabungan/setoran/koreksi",
              ],
            },
          ],
        },
        {
          label: "Wali kelas",
          root: "/peran/wali-kelas",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/alur/satu-hari-tabungan",
                "/tabungan/setoran/kelas",
                "/tabungan/kas/serah-terima",
                "/tabungan/setoran/koreksi",
                "/tabungan/pengawasan/laporan",
              ],
            },
          ],
        },
        {
          label: "Kepala sekolah",
          root: "/peran/kepala-sekolah",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/tabungan/setoran/koreksi",
                "/tabungan/uang-keluar/keperluan",
                "/tabungan/uang-keluar/pencairan",
                "/tabungan/pengawasan/laporan",
                "/tabungan/pengawasan/rekonsiliasi",
              ],
            },
            {
              label: "Modul Utama",
              items: [
                "/mulai/kotak-tugas",
                "/administrasi/aturan-sekolah",
                "/administrasi/pengguna",
                "/administrasi/log-aktivitas",
                "/administrasi/akses-dukungan",
              ],
            },
          ],
        },
        {
          label: "Operator",
          root: "/peran/operator",
          items: [
            {
              label: "Modul Utama",
              items: [
                "/mulai/persiapan-sekolah",
                "/data-induk/rombel",
                "/data-induk/impor",
                "/data-induk/murid-dan-wali",
                "/data-induk/kelengkapan",
                "/administrasi/pengguna",
                "/administrasi/aturan-sekolah",
                "/administrasi/penomoran",
                "/administrasi/modul-langganan",
              ],
            },
            {
              label: "Tabungan Siswa",
              items: [
                "/tabungan/uang-keluar/keperluan",
                "/tabungan/rekening-kartu/kartu",
              ],
            },
          ],
        },
        {
          label: "Pengurus yayasan",
          root: "/peran/yayasan",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/tabungan/pengawasan/laporan",
                "/tabungan/pengawasan/rekonsiliasi",
              ],
            },
            {
              label: "Modul Utama",
              items: [
                "/administrasi/log-aktivitas",
              ],
            },
          ],
        },
        {
          label: "Wali murid",
          root: "/peran/wali-murid",
          items: [
            {
              label: "Tabungan Siswa",
              items: [
                "/alur/murid-baru",
                "/alur/penarikan",
                "/alur/kegiatan-kelas",
                "/alur/akhir-tahun",
                "/bantuan/tanya-jawab",
              ],
            },
          ],
        },
        {
          label: "Alur lengkap",
          root: "/alur",
          items: [
            "/alur/satu-hari-tabungan",
            "/alur/murid-baru",
            "/alur/penarikan",
            "/alur/kegiatan-kelas",
            "/alur/akhir-tahun",
            "/alur/staf-baru",
          ],
        },
        {
          label: "Semua topik",
          items: [
            {
              label: "Tabungan siswa",
              root: "/tabungan",
              items: [
                "/tabungan/rekening-kartu/rekening",
                "/tabungan/rekening-kartu/kartu",
                "/tabungan/setoran/kelas",
                "/tabungan/setoran/meja",
                "/tabungan/setoran/koreksi",
                "/tabungan/kas/serah-terima",
                "/tabungan/kas/tutup-kas",
                "/tabungan/uang-keluar/penarikan",
                "/tabungan/uang-keluar/potongan",
                "/tabungan/uang-keluar/keperluan",
                "/tabungan/uang-keluar/pencairan",
                "/tabungan/pengawasan/laporan",
                "/tabungan/pengawasan/rekonsiliasi",
              ],
            },
            {
              label: "Data induk",
              root: "/data-induk",
              items: ["/data-induk/impor", "/data-induk/murid-dan-wali", "/data-induk/rombel", "/data-induk/kelengkapan"],
            },
            {
              label: "Administrasi sekolah",
              items: [
                "/administrasi/pengguna",
                "/administrasi/aturan-sekolah",
                "/administrasi/penomoran",
                "/administrasi/log-aktivitas",
                "/administrasi/akses-dukungan",
                "/administrasi/modul-langganan",
              ],
            },
          ],
        },
        {
          label: "Bantuan",
          items: ["/bantuan/tanya-jawab", "/bantuan/pesan", "/bantuan/glosarium"],
        },
      ],
    },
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
      name: "Dokumentasi Cendekia",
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
