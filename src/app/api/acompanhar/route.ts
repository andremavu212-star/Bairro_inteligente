import { db } from "@/lib/servidor";

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim().toUpperCase() ?? "";
  const r = await db.query("select categoria, estado from ocorrencias where id = $1", [ref]);
  return r.rows[0] ? Response.json(r.rows[0]) : Response.json({ erro: "Não encontrada" }, { status: 404 });
}