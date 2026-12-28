import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query("alter table utilizadores add column if not exists activo boolean not null default true");
await db.end();
console.log("Base de dados actualizada.");