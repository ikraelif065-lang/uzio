// UZIO — Postgres şeması ve RLS politikalarını uygular.
// Kullanım: DATABASE_URL="postgresql://..." node scripts/apply-schema.mjs
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = (process.env.DATABASE_URL ?? "").trim();
if (!url) {
  console.error("DATABASE_URL tanımlı değil.");
  process.exit(1);
}

const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const client = new pg.Client({
  connectionString: url,
  ssl: local ? undefined : { rejectUnauthorized: false },
});

async function run(file) {
  const sql = await readFile(path.join(root, "db", "postgres", file), "utf8");
  process.stdout.write(`${file} uygulanıyor... `);
  await client.query(sql);
  console.log("tamam");
}

await client.connect();
try {
  await run("schema.sql");
  await run("rls.sql");
  const tables = await client.query(
    "select count(*)::int as n from information_schema.tables where table_schema = 'public'"
  );
  const policies = await client.query(
    "select count(*)::int as n from pg_policies where schemaname = 'public'"
  );
  console.log(`Tablolar: ${tables.rows[0].n}, RLS politikaları: ${policies.rows[0].n}`);
} finally {
  await client.end();
}
