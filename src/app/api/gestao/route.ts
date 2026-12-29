import { db, utilizador } from "@/lib/servidor";

const fechados = "('Resolvida','Rejeitada','Duplicada')";

export async function GET(req: Request) {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const p = new URL(req.url).searchParams;
  const vista = p.get("vista");
  const m = [u.municipio];
  const filtro = "($1::text is null or o.municipio = $1)";
  let sql = "";

  if (vista === "alertas") sql = `
    select * from (
      select o.id, o.categoria, o.municipio, o.bairro, o.estado, a.resolvido,
        extract(day from now() - coalesce((select max(h.data) from historico h where h.ocorrencia = o.id), o.criada))::int as dias
      from ocorrencias o left join avaliacoes a on a.ocorrencia = o.id where ${filtro}) x
    where (estado not in ${fechados} and dias >= 3) or resolvido = false
    order by dias desc limit 200`;
  else if (vista === "repetidos") sql = `
    select o.categoria, o.municipio, min(o.bairro) as bairro, count(*)::int as total, string_agg(o.id, ', ' order by o.criada) as referencias
    from ocorrencias o where ${filtro} and o.estado not in ${fechados}
    group by o.categoria, o.municipio, lower(trim(o.bairro)) having count(*) > 1 order by total desc`;
  else if (vista === "actividade") sql = `
    select h.id, h.ocorrencia, h.estado, h.nota, o.municipio, to_char(h.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI') as data
    from historico h join ocorrencias o on o.id = h.ocorrencia where ${filtro} order by h.id desc limit 100`;
  else if (vista === "mensal") {
    sql = `
    select o.municipio, o.categoria, count(*)::int as total, (count(*) filter (where o.estado = 'Resolvida'))::int as resolvidos
    from ocorrencias o where ${filtro} and to_char(o.criada at time zone 'Africa/Luanda', 'YYYY-MM') = $2
    group by 1, 2 order by 1, 2`;
    m.push(p.get("mes") ?? "");
  } else return Response.json({ erro: "Vista inválida" }, { status: 400 });

  return Response.json((await db.query(sql, m)).rows);
}