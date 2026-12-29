import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  const a = await db.query("select email from utilizadores where municipio is null and perfil = 'Administrador' and activo");
  let novo = null;
  if (!a.rowCount) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    console.log("Vamos criar a conta Admin. Usa um e-mail diferente das contas municipais.");
    const email = (await rl.question("E-mail do Admin: ")).trim().toLowerCase();
    const senha = await rl.question("Palavra-passe (10 ou mais, fica visível): ");
    rl.close();
    console.clear();
    if (!email.includes("@") || senha.length < 10) throw new Error("E-mail inválido ou palavra-passe curta.");
    const sal = randomBytes(16).toString("hex");
    novo = [email, `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`];
  }
  await db.query("begin");
  await db.query("alter table utilizadores drop constraint if exists utilizadores_perfil_check");
  await db.query("update utilizadores set perfil = 'Administrador' where municipio is not null");
  await db.query("update utilizadores set perfil = 'Governo' where municipio is null and perfil <> 'Administrador'");
  if (novo) await db.query(
    `insert into utilizadores (email, senha, municipio, perfil, activo) values ($1, $2, null, 'Administrador', true)
     on conflict (email) do update set senha = excluded.senha, municipio = null, perfil = 'Administrador', activo = true`, novo);
  await db.query("commit");
  console.log("Conta Admin pronta: " + (novo ? novo[0] : a.rows[0].email));
} finally {
  await db.end();
}