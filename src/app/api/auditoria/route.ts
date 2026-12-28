import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u || u.municipio || u.perfil !== "Administrador") return Response.json({ erro: "Acesso reservado à administração provincial" }, { status: 403 });
  const r = await db.query(
    `select a.id, to_char(a.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI') as data,
       x.email, a.colecao, a.accao, a.registo
     from auditoria a join utilizadores x on x.id = a.utilizador order by a.id desc limit 200`);
  return Response.json(r.rows);
}