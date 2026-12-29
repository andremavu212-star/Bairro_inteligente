import { randomBytes, scryptSync } from "node:crypto";
import { db, utilizador } from "@/lib/servidor";
import { papel } from "@/lib/papel";

export async function POST(req: Request) {
  const u = await utilizador();
  if (!u || papel(u) !== "admin") return Response.json({ erro: "Sem permissão" }, { status: 403 });
  const d = await req.json().catch(() => null);
  const id = Number(d?.id);
  const senha = String(d?.senha ?? "");
  if (!Number.isInteger(id) || id === u.id || senha.length < 10) return Response.json({ erro: "Dados inválidos" }, { status: 400 });
  const sal = randomBytes(16).toString("hex");
  await db.query("update utilizadores set senha = $1 where id = $2", [`${sal}:${scryptSync(senha, sal, 64).toString("hex")}`, id]);
  await db.query("delete from sessoes where utilizador = $1", [id]);
  return Response.json({ ok: true });
}