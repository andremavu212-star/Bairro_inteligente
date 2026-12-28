import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, resumo, utilizador } from "@/lib/servidor";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });

export async function GET() {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const r = await db.query("select email, municipio, perfil from utilizadores where id = $1", [u.id]);
  return Response.json(r.rows[0]);
}

export async function PATCH(req: Request) {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const d = await req.json().catch(() => null);
  const nova = String(d?.nova ?? "");
  if (nova.length < 10) return erro("A nova palavra-passe precisa de 10 caracteres", 400);
  const r = await db.query("select senha from utilizadores where id = $1", [u.id]);
  const [sal, hash] = r.rows[0].senha.split(":");
  if (!timingSafeEqual(Buffer.from(hash, "hex"), scryptSync(String(d?.actual ?? ""), sal, 64))) return erro("Palavra-passe actual incorrecta", 403);
  const novoSal = randomBytes(16).toString("hex");
  await db.query("update utilizadores set senha = $1 where id = $2", [`${novoSal}:${scryptSync(nova, novoSal, 64).toString("hex")}`, u.id]);
  const token = (await cookies()).get("sessao")?.value ?? "";
  await db.query("delete from sessoes where utilizador = $1 and token <> $2", [u.id, resumo(token)]);
  return Response.json({ ok: true });
}