import { randomBytes } from "node:crypto";
import { db, utilizador } from "@/lib/servidor";
import { categorias, municipios, seguinte } from "@/lib/fluxo";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });

export async function GET() {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const r = await db.query(
    `select o.id, o.categoria, o.descricao, o.municipio, o.bairro, o.estado, o.foto,
       (select json_agg(concat(to_char(h.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI'), ' ', h.estado, '. ', h.nota, ' (', coalesce(x.email, 'cidadão'), ')') order by h.id)
        from historico h left join utilizadores x on x.id = h.utilizador where h.ocorrencia = o.id) as historico
     from ocorrencias o where $1::text is null or o.municipio = $1 order by o.criada desc limit 100`, [u.municipio]);
  return Response.json(r.rows);
}

export async function POST(req: Request) {
  const d = await req.json().catch(() => null);
  const bairro = String(d?.bairro ?? "").trim(), descricao = String(d?.descricao ?? "").trim();
  const foto = d?.foto ? String(d.foto) : null;
  if (!categorias.includes(d?.categoria) || !municipios.includes(d?.municipio) || !bairro || bairro.length > 100 || !descricao || descricao.length > 2000) return erro("Dados inválidos", 400);
  if (foto && (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 600000)) return erro("Fotografia inválida", 400);
  const id = `OCO-${randomBytes(6).toString("hex").toUpperCase()}`;
  const gps = Number.isFinite(d.lat) && Number.isFinite(d.lng);
  await db.query(
    `with nova as (
       insert into ocorrencias (id, categoria, descricao, municipio, bairro, foto, local)
       values ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($7,$8), 4326)::geography) returning id)
     insert into historico (ocorrencia, estado, nota) select id, 'Aberta', 'Portal do cidadão' from nova`,
    [id, d.categoria, descricao, d.municipio, bairro, foto, gps ? d.lng : null, gps ? d.lat : null]);
  return Response.json({ id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const d = await req.json().catch(() => null);
  const nota = String(d?.nota ?? "").trim();
  if (!nota) return erro("Justificação obrigatória", 400);
  const actual = await db.query("select estado from ocorrencias where id = $1 and ($2::text is null or municipio = $2)", [d.id, u.municipio]);
  const antes = actual.rows[0]?.estado;
  if (!seguinte[antes]?.includes(d.estado)) return erro("Alteração não permitida", 403);
  const r = await db.query(
    `with alterada as (update ocorrencias set estado = $1::text where id = $2 and estado = $3 returning id)
     insert into historico (ocorrencia, estado, nota, utilizador) select id, $1::text, $4::text, $5::int from alterada`,
    [d.estado, d.id, antes, nota, u.id]);
  return r.rowCount ? Response.json({ ok: true }) : erro("Já foi alterada. Actualiza a página.", 409);
}