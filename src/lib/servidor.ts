import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { Pool } from "pg";

export const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
export const resumo = (t: string) => createHash("sha256").update(t).digest("hex");

export async function utilizador() {
  const t = (await cookies()).get("sessao")?.value;
  if (!t) return null;
  const r = await db.query("select u.id, u.municipio, u.perfil from sessoes s join utilizadores u on u.id = s.utilizador where s.token = $1 and s.expira > now()", [resumo(t)]);
  return (r.rows[0] as { id: number; municipio: string | null; perfil: string }) ?? null;
}