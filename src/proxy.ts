import { NextResponse, type NextRequest } from "next/server";
import { db, resumo } from "@/lib/servidor";
import { papel, podeAbrir, type Papel } from "@/lib/papel";

const negar = (status: number) => NextResponse.json({ erro: "O teu perfil não permite esta operação" }, { status });

async function apiPermitida(p: Papel, req: NextRequest) {
  const rota = req.nextUrl.pathname;
  const q = req.nextUrl.searchParams;
  if (rota === "/api/sessao" || rota === "/api/eu" || rota === "/api/conta") return true;
  if (rota.startsWith("/api/utilizadores")) return p === "admin";
  if (p === "admin") return req.method === "GET" && (rota === "/api/auditoria" || (rota === "/api/gestao" && q.get("vista") === "actividade"));
  if (p === "municipal") return true;
  if (rota === "/api/cidadaos") return false;
  if (req.method === "GET") return true;
  if (rota !== "/api/dados") return false;
  const corpo = await req.clone().json().catch(() => null);
  return corpo?.c === "avisos";
}

export async function proxy(req: NextRequest) {
  const rota = req.nextUrl.pathname;
  const api = rota.startsWith("/api/");
  const token = req.cookies.get("sessao")?.value;
  const r = token
    ? await db.query("select u.municipio, u.perfil from sessoes s join utilizadores u on u.id = s.utilizador where s.token = $1 and s.expira > now() and u.activo", [resumo(token)])
    : null;
  const u = r?.rows[0];

  if (!u) {
    if (!api) return NextResponse.redirect(new URL("/entrar", req.url));
    if (["/api/pedidos", "/api/avaliar", "/api/sessao"].includes(rota)) return NextResponse.next();
    const publico = ["/api/acompanhar", "/api/transparencia"].includes(rota) || rota === "/api/dados" && ["bairros", "activos", "obras", "avisos"].includes(req.nextUrl.searchParams.get("c") ?? "");
    return req.method === "GET" && publico ? NextResponse.next() : negar(401);
  }

  const p = papel(u);
  if (api) return (await apiPermitida(p, req)) ? NextResponse.next() : negar(403);
  if (podeAbrir(p, rota)) return NextResponse.next();
  return NextResponse.redirect(new URL(p === "admin" ? "/utilizadores" : "/", req.url));
}

export const config = { matcher: ["/((?!participar|entrar|apple-icon|_next|.*\\..*).*)"] };