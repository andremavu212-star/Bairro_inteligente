import { NextResponse, type NextRequest } from "next/server";
import { db, resumo } from "@/lib/servidor";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get("sessao")?.value;
  if (token) {
    const r = await db.query("select 1 from sessoes where token = $1 and expira > now()", [resumo(token)]);
    if (r.rowCount) return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/entrar", req.url));
}

export const config = { matcher: ["/((?!api|participar|entrar|_next|.*\\..*).*)"] };