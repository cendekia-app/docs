// "Was this helpful?" answers from the page feedback widget, stored in D1 (binding FEEDBACK). The page sends one row per
// rating and one per optional comment. No IP address, cookie or account is stored: only the page, the answer, the text
// the reader typed and the country Cloudflare reports. Anything malformed is refused; nothing here is ever read back
// by the page.
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

// The part of the D1 binding this endpoint uses.
type Statement = { bind: (...values: unknown[]) => Statement; run: () => Promise<unknown> };
type Database = { prepare: (sql: string) => Statement; batch: (statements: Statement[]) => Promise<unknown> };

// Cloudflare Workers Builds deploys without running migrations, so the table is made on the first write after each
// start. The statements match migrations/0001_feedback.sql and are safe to repeat.
let ready: Promise<unknown> | null = null;
function ensureTable(db: Database) {
  ready ??= db
    .batch([
      db.prepare(
        "CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, event TEXT NOT NULL CHECK (event IN ('feedback', 'feedback_comment')), helpful TEXT NOT NULL CHECK (helpful IN ('yes', 'no')), path TEXT NOT NULL, comment TEXT, country TEXT)",
      ),
      db.prepare("CREATE INDEX IF NOT EXISTS feedback_path_created ON feedback (path, created_at)"),
    ])
    .catch((error) => {
      ready = null;
      throw error;
    });
  return ready;
}

const MAX_BODY = 4096;
const MAX_COMMENT = 1000;
const MAX_PATH = 300;

type Row = { event: "feedback" | "feedback_comment"; helpful: "yes" | "no"; path: string; comment: string | null };

function parse(value: unknown): Row | null {
  if (!value || typeof value !== "object") return null;
  const { event, helpful, path, comment } = value as Record<string, unknown>;
  if (event !== "feedback" && event !== "feedback_comment") return null;
  if (helpful !== "yes" && helpful !== "no") return null;
  if (typeof path !== "string" || !path.startsWith("/") || path.length > MAX_PATH) return null;
  if (event === "feedback_comment") {
    if (typeof comment !== "string" || !comment.trim()) return null;
    return { event, helpful, path, comment: comment.trim().slice(0, MAX_COMMENT) };
  }
  return { event, helpful, path, comment: null };
}

export const POST: APIRoute = async ({ request }) => {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) return new Response(null, { status: 413 });
  const text = await request.text();
  if (text.length > MAX_BODY) return new Response(null, { status: 413 });
  let row: Row | null = null;
  try {
    row = parse(JSON.parse(text));
  } catch {
    row = null;
  }
  if (!row) return new Response(null, { status: 400 });
  const db = (env as { FEEDBACK?: Database }).FEEDBACK;
  if (!db) return new Response(null, { status: 503 });
  const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null;
  await ensureTable(db);
  await db
    .prepare("INSERT INTO feedback (created_at, event, helpful, path, comment, country) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(new Date().toISOString(), row.event, row.helpful, row.path, row.comment, country)
    .run();
  return new Response(null, { status: 204 });
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: "POST" } });
