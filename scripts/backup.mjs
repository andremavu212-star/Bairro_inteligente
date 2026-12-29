import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const tabelas = await db.query("select table_name as t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name not in ('sessoes','limites','spatial_ref_sys')");
const copia = {};
for (const { t } of tabelas.rows) {
  const r = await db.query(`select coalesce(jsonb_agg(to_jsonb(x) - 'senha'), '[]') as linhas from "${t}" x`);
  copia[t] = r.rows[0].linhas;
}
await db.end();
const pasta = join(homedir(), "Backups-Bairro");
mkdirSync(pasta, { recursive: true });
const ficheiro = join(pasta, `bairro-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(ficheiro, JSON.stringify(copia));
console.log("Copia guardada em " + ficheiro);