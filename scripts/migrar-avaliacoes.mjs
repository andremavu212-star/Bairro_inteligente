import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`create table if not exists avaliacoes (ocorrencia text primary key references ocorrencias on delete cascade, estrelas int not null check (estrelas between 1 and 5), resolvido boolean not null, comentario text, data timestamptz not null default now());
alter table avaliacoes enable row level security;`);
await db.end();