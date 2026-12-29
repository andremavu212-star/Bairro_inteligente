import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u?.municipio) return Response.json({ erro: "Sem acesso" }, { status: 403 });
  const r = await db.query(
    `select o.id, o.categoria, o.descricao, o.municipio, o.bairro, o.estado, c.nome, c.email, c.telefone, a.estrelas, a.resolvido, a.comentario,
       (select json_agg(json_build_object('estado', h.estado, 'data', to_char(h.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI')) order by h.id) from historico h where h.ocorrencia = o.id) as etapas
     from ocorrencias o join contactos c on c.ocorrencia = o.id left join avaliacoes a on a.ocorrencia = o.id
     where $1::text is null or o.municipio = $1 order by o.criada desc limit 200`, [u.municipio]);
  return Response.json(r.rows);
}