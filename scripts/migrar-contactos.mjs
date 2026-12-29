import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`create table if not exists contactos (ocorrencia text primary key references ocorrencias on delete cascade, nome text not null, email text not null, telefone text not null);
alter table contactos enable row level security;`);
await db.end();