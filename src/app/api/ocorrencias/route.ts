import { randomBytes } from "node:crypto";
import { db, utilizador } from "@/lib/servidor";
import { categorias, municipios, seguinte, prazos, fechados } from "@/lib/fluxo";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });
const envios = new Map<string, { n: number; ate: number }>();

export async function GET() {
  const u = await utilizador();
  if (!u || (!u.municipio && u.perfil !== "Governo")) return erro("Sem acesso", 403);
  const r = await db.query(
    `select o.id, o.categoria, o.descricao, o.municipio, o.bairro, o.estado, o.prioridade, o.responsavel,
       to_char(o.prazo, 'YYYY-MM-DD') as prazo, o.foto is not null as tem_foto,
       ST_Y(o.local::geometry) as lat, ST_X(o.local::geometry) as lng,
       (select json_agg(concat(to_char(h.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI'), ' ', h.estado, '. ', h.nota, ' (', coalesce(x.email, 'cidadão'), ')') order by h.id)
        from historico h left join utilizadores x on x.id = h.utilizador where h.ocorrencia = o.id) as historico
     from ocorrencias o where $1::text is null or o.municipio = $1 order by o.criada desc limit 500`, [u.municipio]);
  return Response.json(r.rows);
}

export async function POST(req: Request) {
  const u = await utilizador();
  if (!u) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    const e = envios.get(ip);
    const actual = e && e.ate > Date.now() ? e : { n: 0, ate: Date.now() + 3600000 };
    if (actual.n >= 10) return erro("Demasiados envios. Tenta mais tarde.", 429);
    envios.set(ip, { ...actual, n: actual.n + 1 });
  }
  const d = await req.json().catch(() => null);
  const bairro = String(d?.bairro ?? "").trim(), descricao = String(d?.descricao ?? "").trim();
  const foto = d?.foto ? String(d.foto) : null;
  if (!categorias.includes(d?.categoria) || !municipios.includes(d?.municipio) || !bairro || bairro.length > 100 || !descricao || descricao.length > 2000) return erro("Dados inválidos", 400);
  if (!u?.municipio || d.municipio !== u.municipio) return erro("Só a Administração Municipal regista aqui, no seu município", 403);
  if (foto && (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 600000)) return erro("Fotografia inválida", 400);
  const id = `OCO-${randomBytes(6).toString("hex").toUpperCase()}`;
  const gps = Number.isFinite(d.lat) && Number.isFinite(d.lng);
  await db.query(
    `with nova as (
       insert into ocorrencias (id, categoria, descricao, municipio, bairro, foto, local)
       values ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($7,$8), 4326)::geography) returning id)
     insert into historico (ocorrencia, estado, nota, utilizador) select id, 'Aberta', $9::text, $10::int from nova`,
    [id, d.categoria, descricao, d.municipio, bairro, foto, gps ? d.lng : null, gps ? d.lat : null, u ? "Registo interno" : "Portal do cidadão", u?.id ?? null]);
  return Response.json({ id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const u = await utilizador();
  if (!u || (!u.municipio && u.perfil !== "Governo")) return erro("Sem acesso", 403);
  const d = await req.json().catch(() => null);
  if (!u.municipio) return erro("Só a Administração Municipal trata ocorrências", 403); const actual = await db.query("select estado, municipio from ocorrencias where id = $1 and ($2::text is null or municipio = $2)", [d?.id, u.municipio]);
  if (!actual.rowCount) return erro("Ocorrência não encontrada", 404);
  const { estado: antes, municipio } = actual.rows[0];
  if (u.perfil === "Fiscal" || (u.perfil === "Técnico" && (d.prioridade || antes === "Em verificação" || !["Em execução", "Suspensa", "Em verificação"].includes(d.estado)))) return erro("O teu perfil não permite esta acção", 403);
  const auditar = (accao: string) => db.query("insert into auditoria (utilizador, colecao, registo, accao) values ($1,'ocorrencias',$2,$3)", [u.id, d.id, accao]);

  if (d.prioridade) {
    if (!Object.hasOwn(prazos, d.prioridade) || fechados.includes(antes)) return erro("Prioridade não permitida", 400);
    await db.query(
      `with p as (update ocorrencias set prioridade = $2, prazo = (now() at time zone 'Africa/Luanda')::date + $3::int where id = $1 returning id)
       insert into historico (ocorrencia, estado, nota, utilizador) select id, $4::text, $5::text, $6::int from p`,
      [d.id, d.prioridade, prazos[d.prioridade], antes, `Prioridade ${d.prioridade}`, u.id]);
    await auditar(`Prioridade ${d.prioridade}`);
    return Response.json({ ok: true });
  }

  const nota = String(d.nota ?? "").trim();
  if (!nota) return erro("Justificação obrigatória", 400);
  if (!seguinte[antes]?.includes(d.estado)) return erro("Alteração não permitida", 403);
  if (d.estado === "Em verificação" && ["Avaria de iluminação", "Estrada danificada", "Acumulação de resíduos"].includes((await db.query("select categoria from ocorrencias where id = $1", [d.id])).rows[0].categoria)) {
    const prova = await db.query("select 1 from fotos_activos where activo = $1 limit 1", [d.id]);
    if (!prova.rowCount) return erro("Junta uma fotografia de evidência antes de enviar", 400);
  }
  if (d.estado === "Resolvida") {
    const h = await db.query("select utilizador from historico where ocorrencia = $1 and estado = 'Em verificação' and nota not like 'Prioridade %' order by id desc limit 1", [d.id]);
    if (h.rows[0]?.utilizador === u.id) {
      const outros = await db.query("select 1 from utilizadores where activo and id <> $1 and municipio = $2 limit 1", [u.id, municipio]);
      if (outros.rowCount) return erro("Outro utilizador tem de verificar o teu trabalho", 403);
    }
  }
  const r = await db.query(
    `with alterada as (
       update ocorrencias set estado = $1::text, responsavel = case when $1::text = 'Atribuída' then $4::text else responsavel end
       where id = $2 and estado = $3 returning id)
     insert into historico (ocorrencia, estado, nota, utilizador) select id, $1::text, $4::text, $5::int from alterada`,
    [d.estado, d.id, antes, nota, u.id]);
  if (!r.rowCount) return erro("Já foi alterada. Actualiza a página.", 409);
  await auditar(d.estado);
  return Response.json({ ok: true });
}