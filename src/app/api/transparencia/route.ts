import { db } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await db.query(
    `select municipio, count(*)::int as total,
       (count(*) filter (where estado = 'Resolvida'))::int as resolvidos,
       (count(*) filter (where estado not in ('Resolvida','Rejeitada','Duplicada')))::int as abertos
     from ocorrencias group by municipio order by municipio`);
  return Response.json(r.rows);
}