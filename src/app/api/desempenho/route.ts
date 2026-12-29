import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const r = await db.query(
    `select o.id, o.categoria, o.municipio, o.bairro, o.estado,
       ST_Y(o.local::geometry)::float8 as lat, ST_X(o.local::geometry)::float8 as lng,
       case when o.estado = 'Resolvida' then (extract(epoch from
         (select max(h.data) from historico h where h.ocorrencia = o.id and h.estado = 'Resolvida') - o.criada) / 3600)::float8 end as horas,
       a.estrelas, a.resolvido
     from ocorrencias o left join avaliacoes a on a.ocorrencia = o.id
     where $1::text is null or o.municipio = $1 order by o.criada desc`, [u.municipio]);
  return Response.json(r.rows);
}