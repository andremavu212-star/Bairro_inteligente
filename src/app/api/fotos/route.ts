import { db, utilizador } from "@/lib/servidor";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });
async function permitido(activo: unknown, municipio: string | null) {
  const r = await db.query("select 1 from registos where colecao = 'activos' and id = $1 and ($2::text is null or municipio = $2) union all select 1 from ocorrencias where id = $1 and ($2::text is null or municipio = $2)", [activo, municipio]);
  return !!r.rowCount;
}

export async function GET(req: Request) {
  const u = await utilizador();
  const activo = new URL(req.url).searchParams.get("activo");
  if (!u || (!u.municipio && u.perfil !== "Governo") || !(await permitido(activo, u.municipio))) return erro("Sem permissão", 403);
  const r = await db.query("select id, foto from fotos_activos where activo = $1 order by id", [activo]);
  return Response.json(r.rows);
}

export async function POST(req: Request) {
  const u = await utilizador();
  const d = await req.json().catch(() => null);
  if (!u?.municipio || !(await permitido(d?.activo, u.municipio))) return erro("Sem permissão", 403);
  const foto = String(d.foto ?? "");
  if (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 600000) return erro("Fotografia inválida", 400);
  const r = await db.query(
    `insert into fotos_activos (activo, foto, utilizador)
     select $1::text, $2::text, $3::int where (select count(*) from fotos_activos where activo = $1::text) < 6`, [d.activo, foto, u.id]);
  if (!r.rowCount) return erro("Máximo de 6 fotografias por activo", 400);
  await db.query("insert into auditoria (utilizador, colecao, registo, accao) values ($1,'fotografias',$2,'Fotografia adicionada')", [u.id, d.activo]);
  return Response.json({ ok: true });
}