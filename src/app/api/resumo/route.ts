import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const r = await db.query(
    `select municipio, count(*)::int as total,
       count(*) filter (where estado not in ('Resolvida','Rejeitada','Duplicada'))::int as abertas
     from ocorrencias where $1::text is null or municipio = $1 group by municipio order by municipio`, [u.municipio]);
  return Response.json(r.rows);
}