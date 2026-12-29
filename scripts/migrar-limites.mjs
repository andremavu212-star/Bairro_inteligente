import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`create table if not exists limites (chave text primary key, n int not null, ate timestamptz not null);
alter table limites enable row level security;`);
await db.end();