import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query("alter table ocorrencias add column if not exists prioridade text, add column if not exists prazo date, add column if not exists responsavel text");
await db.end();
console.log("Base de dados actualizada.");