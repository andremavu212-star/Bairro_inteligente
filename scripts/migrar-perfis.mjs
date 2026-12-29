import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  const a = await db.query("select 1 from utilizadores where municipio is null and perfil = 'Administrador' and activo");
  if (!a.rowCount) throw new Error("Não existe um Administrador provincial activo. Nada foi alterado.");
  await db.query("begin");
  await db.query("alter table utilizadores drop constraint if exists utilizadores_perfil_check");
  await db.query("update utilizadores set perfil = 'Administrador' where municipio is not null");
  await db.query("update utilizadores set perfil = 'Governo' where municipio is null and perfil <> 'Administrador'");
  await db.query("commit");
} finally {
  await db.end();
}