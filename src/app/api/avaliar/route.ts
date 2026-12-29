import { db } from "@/lib/servidor";

export async function POST(req: Request) {
  const d = await req.json().catch(() => null);
  const ref = String(d?.ref ?? "").trim().toUpperCase();
  const estrelas = Number(d?.estrelas);
  if (!Number.isInteger(estrelas) || estrelas < 1 || estrelas > 5) return Response.json({ erro: "Escolhe uma nota" }, { status: 400 });
  const r = await db.query(
    `insert into avaliacoes (ocorrencia, estrelas, resolvido, comentario)
     select id, $2::int, $3::boolean, $4::text from ocorrencias where id = $1 and estado = 'Resolvida'
     on conflict (ocorrencia) do nothing`,
    [ref, estrelas, d.resolvido === "sim", String(d.comentario ?? "").slice(0, 500)]);
  return r.rowCount ? Response.json({ ok: true }) : Response.json({ erro: "Este pedido já foi avaliado ou ainda não está resolvido" }, { status: 409 });
}