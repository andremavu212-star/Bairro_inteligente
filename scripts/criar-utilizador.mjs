import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import pg from "pg";

const r = createInterface({ input: process.stdin, output: process.stdout });
const email = (await r.question("E-mail para entrar: ")).trim().toLowerCase();
const senha = await r.question("Palavra-passe (mínimo 10, fica visível): ");
const municipio = (await r.question("Município (vazio = toda a província): ")).trim() || null;
r.close();
if (!email || senha.length < 10) throw new Error("Dados inválidos.");
const sal = randomBytes(16).toString("hex");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query("insert into utilizadores (email, senha, municipio) values ($1,$2,$3) on conflict (email) do update set senha = $2, municipio = $3", [email, `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`, municipio]);
await db.end();
console.log("Utilizador pronto.");