import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query("alter table utilizadores add column if not exists perfil text not null default 'Administrador'");
await db.end();
console.log("Base de dados actualizada.");