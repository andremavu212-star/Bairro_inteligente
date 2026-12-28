import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`
create table if not exists registos (
  colecao text not null, id text not null, municipio text, dados jsonb not null,
  criado timestamptz not null default now(), primary key (colecao, id));
create table if not exists auditoria (
  id serial primary key, utilizador int not null references utilizadores,
  colecao text not null, registo text not null, accao text not null,
  data timestamptz not null default now());
alter table registos enable row level security;
alter table auditoria enable row level security;
`);
await db.end();
console.log("Base de dados actualizada.");