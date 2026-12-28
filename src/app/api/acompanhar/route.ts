import { db } from "@/lib/servidor";

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim().toUpperCase() ?? "";
  const r = await db.query("select categoria, estado from ocorrencias where id = $1", [ref]);
  if (!r.rows[0]) return Response.json({ erro: "Não encontrada" }, { status: 404 });
  // Só estado e data: as notas internas não são públicas
  const h = await db.query("select estado, to_char(data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI') as data from historico where ocorrencia = $1 order by id", [ref]);
  return Response.json({ ...r.rows[0], etapas: h.rows.filter((x, i) => x.estado !== h.rows[i - 1]?.estado) });
}