import { db, resumo } from "@/lib/servidor";

export async function excedeu(req: Request, accao: string, maximo: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const r = await db.query(
    `insert into limites values ($1, 1, now() + interval '1 hour')
     on conflict (chave) do update set
       n = case when limites.ate > now() then limites.n + 1 else 1 end,
       ate = case when limites.ate > now() then limites.ate else now() + interval '1 hour' end
     returning n`, [resumo(`${accao}:${ip}`)]);
  return r.rows[0].n > maximo;
}