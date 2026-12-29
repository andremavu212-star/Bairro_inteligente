import { excedeu } from "@/lib/limite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, resumo } from "@/lib/servidor";

const falhas = new Map<string, { n: number; ate: number }>();

export async function POST(req: Request) {
  if (await excedeu(req, "entrar", 30)) return Response.json({ erro: "Demasiadas tentativas" }, { status: 429 });
  const d = await req.json().catch(() => null);
  const email = String(d?.email ?? "").trim().toLowerCase();
  const f = falhas.get(email);
  if (f && f.n >= 5 && f.ate > Date.now()) return Response.json({ erro: "Demasiadas tentativas" }, { status: 429 });
  const r = await db.query("select id, senha from utilizadores where email = $1 and activo", [email]);
  const [sal, hash] = (r.rows[0]?.senha ?? "x:00").split(":");
  const dado = scryptSync(String(d?.senha ?? ""), sal, 64);
  const certo = Buffer.from(hash, "hex");
  if (certo.length !== dado.length || !timingSafeEqual(certo, dado)) {
    falhas.set(email, { n: f && f.ate > Date.now() ? f.n + 1 : 1, ate: Date.now() + 15 * 60000 });
    return Response.json({ erro: "Credenciais inválidas" }, { status: 401 });
  }
  falhas.delete(email);
  const token = randomBytes(32).toString("hex");
  await db.query("insert into sessoes values ($1, $2, now() + interval '8 hours')", [resumo(token), r.rows[0].id]);
  (await cookies()).set("sessao", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 28800 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  const c = await cookies();
  await db.query("delete from sessoes where token = $1", [resumo(c.get("sessao")?.value ?? "")]);
  c.delete("sessao");
  return Response.json({ ok: true });
}