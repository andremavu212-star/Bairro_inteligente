import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
const senha = process.env.ADMIN_SENHA;
if (!email.includes("@") || senha.length < 10) throw new Error("E-mail inválido ou palavra-passe com menos de 10 caracteres.");

const sal = randomBytes(16).toString("hex");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const r = await db.query(
  `insert into utilizadores (email, senha, municipio, perfil, activo) values ($1, $2, null, 'Administrador', true)
   on conflict (email) do update set senha = excluded.senha, municipio = null, perfil = 'Administrador', activo = true
   returning id`,
  [email, `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`]);
await db.query("delete from sessoes where utilizador = $1", [r.rows[0].id]);
await db.end();
console.log("Conta Admin pronta: " + email);