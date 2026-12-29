import { utilizador } from "@/lib/servidor";
import { papel } from "@/lib/papel";

export async function GET() {
  const u = await utilizador();
  if (!u) return Response.json({ erro: "Sem sessão" }, { status: 401 });
  return Response.json({ papel: papel(u), municipio: u.municipio });
}