import { db, utilizador } from "@/lib/servidor";

export async function GET(req: Request) {
  const u = await utilizador();
  if (!u || (!u.municipio && u.perfil !== "Governo")) return new Response(null, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  const r = await db.query("select foto from ocorrencias where id = $1 and ($2::text is null or municipio = $2)", [id, u.municipio]);
  const foto: string | undefined = r.rows[0]?.foto;
  if (!foto) return new Response(null, { status: 404 });
  return new Response(Buffer.from(foto.split(",")[1], "base64"), { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" } });
}