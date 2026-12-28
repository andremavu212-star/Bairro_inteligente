import { randomBytes, scryptSync } from "node:crypto";
import { db, utilizador } from "@/lib/servidor";
import { municipios } from "@/lib/fluxo";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });
const perfis = ["Administrador", "Supervisor", "Técnico", "Fiscal"];
async function provincial() {
  const u = await utilizador();
  return u && u.municipio === null && u.perfil === "Administrador" ? u : null;
}

export async function GET() {
  if (!(await provincial())) return erro("Acesso reservado à administração provincial", 403);
  const r = await db.query("select id, email, municipio, activo, perfil from utilizadores order by email");
  return Response.json(r.rows);
}

export async function POST(req: Request) {
  if (!(await provincial())) return erro("Sem permissão", 403);
  const d = await req.json().catch(() => null);
  const email = String(d?.email ?? "").trim().toLowerCase();
  const senha = String(d?.senha ?? "");
  const municipio = String(d?.municipio ?? "") || null;
  if (!email.includes("@") || senha.length < 10 || (municipio && !municipios.includes(municipio))) return erro("Dados inválidos", 400);
  const sal = randomBytes(16).toString("hex");
  const r = await db.query("insert into utilizadores (email, senha, municipio, perfil) values ($1,$2,$3,$4) on conflict (email) do nothing", [email, `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`, municipio, perfis.includes(d?.perfil) ? d.perfil : "Técnico"]);
  return r.rowCount ? Response.json({ ok: true }) : erro("Esse e-mail já existe", 409);
}

export async function PATCH(req: Request) {
  const u = await provincial();
  if (!u) return erro("Sem permissão", 403);
  const d = await req.json().catch(() => null);
  const id = Number(d?.id);
  if (!Number.isInteger(id) || id === u.id) return erro("Não podes alterar a tua própria conta", 400);
  await db.query("update utilizadores set activo = $1 where id = $2", [Boolean(d.activo), id]);
  if (perfis.includes(d.perfil)) await db.query("update utilizadores set perfil = $1 where id = $2", [d.perfil, id]);
  if (!d.activo) await db.query("delete from sessoes where utilizador = $1", [id]);
  return Response.json({ ok: true });
}