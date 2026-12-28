import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const r = await db.query(
    `select o.municipio, count(*)::int as total, count(h.data)::int as resolvidas,
       count(*) filter (where (h.data at time zone 'Africa/Luanda')::date <= o.prazo)::int as no_prazo,
       count(*) filter (where h.data is not null and o.prazo is not null)::int as com_prazo,
       round(avg(extract(epoch from h.data - o.criada)) / 3600, 1)::float as horas
     from ocorrencias o
     left join lateral (select data from historico where ocorrencia = o.id and estado = 'Resolvida' and o.estado = 'Resolvida' order by id desc limit 1) h on true
     where $1::text is null or o.municipio = $1 group by o.municipio order by o.municipio`, [u.municipio]);
  return Response.json(r.rows);
}