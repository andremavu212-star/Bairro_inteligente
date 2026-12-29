import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const r = await db.query(
    `select a.id, to_char(a.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI') as data,
       x.email, a.colecao, a.accao, a.registo
     from auditoria a join utilizadores x on x.id = a.utilizador where $1::text is null or x.municipio = $1 order by a.id desc limit 200`, [u.municipio]);
  return Response.json(r.rows);
}