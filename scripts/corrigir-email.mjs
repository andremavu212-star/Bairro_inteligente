import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const r = await db.query("update utilizadores set email = $1 where email = $2",
  ["adminbairrointeligente@gmail.com", "adminbairrointe@ligentegmail.com"]);
console.log(r.rowCount ? "E-mail corrigido" : "Conta não encontrada");
await db.end();