import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`
create extension if not exists postgis with schema extensions;
create table if not exists utilizadores (id serial primary key, email text unique not null, senha text not null, municipio text);
create table if not exists sessoes (token text primary key, utilizador int not null references utilizadores, expira timestamptz not null);
create table if not exists ocorrencias (
  id text primary key, categoria text not null, descricao text not null,
  municipio text not null, bairro text not null, foto text,
  local extensions.geography(point, 4326), estado text not null default 'Aberta',
  criada timestamptz not null default now());
create table if not exists historico (
  id serial primary key, ocorrencia text not null references ocorrencias,
  estado text not null, nota text not null, utilizador int references utilizadores,
  data timestamptz not null default now());
alter table utilizadores enable row level security;
alter table sessoes enable row level security;
alter table ocorrencias enable row level security;
alter table historico enable row level security;
`);
await db.end();
console.log("Tabelas prontas.");