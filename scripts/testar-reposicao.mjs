import { readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import pg from "pg";

const pasta = join(homedir(), "Backups-Bairro");
const ultimo = readdirSync(pasta).filter((f) => f.endsWith(".json")).sort().at(-1);
const copia = JSON.parse(readFileSync(join(pasta, ultimo), "utf8"));
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
let falhas = 0;
await db.query("begin");
for (const [t, linhas] of Object.entries(copia)) {
  await db.query("savepoint s");
  try {
    await db.query(`create temp table "r_${t}" as table public."${t}" with no data`);
    const r = await db.query(`insert into "r_${t}" select * from jsonb_populate_recordset(null::public."${t}", $1::jsonb)`, [JSON.stringify(linhas)]);
    console.log(`OK     ${t}: ${r.rowCount} de ${linhas.length}`);
  } catch (e) {
    falhas++;
    await db.query("rollback to savepoint s");
    console.log(`FALHA  ${t}: ${e.message}`);
  }
}
await db.query("rollback");
await db.end();
console.log(falhas ? `${falhas} tabela(s) com falha.` : "A copia pode ser lida e reposta. As palavras-passe nao estao incluidas.");