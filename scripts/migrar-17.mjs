import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`
create table if not exists fotos_activos (
  id serial primary key, activo text not null, foto text not null,
  utilizador int not null references utilizadores, data timestamptz not null default now());
alter table fotos_activos enable row level security;
`);
await db.end();
console.log("Base de dados actualizada.");