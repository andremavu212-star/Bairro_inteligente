import { db, utilizador } from "@/lib/servidor";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  const r = await db.query(
    `select count(*) filter (where estado = 'Aberta')::int as novos,
       count(*) filter (where prazo < (now() at time zone 'Africa/Luanda')::date and estado not in ('Resolvida','Rejeitada','Duplicada'))::int as atrasados
     from ocorrencias where $1::text is null or municipio = $1`, [u.municipio]);
  return Response.json(r.rows[0]);
}