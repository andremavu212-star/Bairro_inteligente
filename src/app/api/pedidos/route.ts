import { randomBytes } from "node:crypto";
import { db } from "@/lib/servidor";
import { categorias, municipios } from "@/lib/fluxo";

const erro = (m: string, status = 400) => Response.json({ erro: m }, { status });
const envios = new Map<string, { n: number; ate: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const antes = envios.get(ip);
  const e = antes && antes.ate > Date.now() ? antes : { n: 0, ate: Date.now() + 3600000 };
  if (e.n >= 20) return erro("Demasiados envios. Tenta mais tarde.", 429);
  envios.set(ip, { ...e, n: e.n + 1 });

  const d = await req.json().catch(() => null);
  const t = (k: string) => String(d?.[k] ?? "").trim();
  const [nome, email, telefone, bairro, descricao] = ["nome", "email", "telefone", "bairro", "descricao"].map(t);
  const foto = t("foto") || null;
  if (nome.length < 5 || nome.length > 100) return erro("Escreve o nome completo");
  if (email.length > 120 || !/^\S+@\S+\.\S+$/.test(email)) return erro("E-mail inválido");
  if (!/^\+?[\d ]{9,16}$/.test(telefone)) return erro("Telefone inválido");
  if (!categorias.includes(d?.categoria) || !municipios.includes(d?.municipio) || !bairro || bairro.length > 100 || !descricao || descricao.length > 2000) return erro("Preenche o problema e o local");
  if (foto && (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 600000)) return erro("Fotografia inválida");

  const id = `OCO-${randomBytes(6).toString("hex").toUpperCase()}`;
  const gps = Number.isFinite(d.lat) && Number.isFinite(d.lng);
  await db.query(
    `with nova as (
       insert into ocorrencias (id, categoria, descricao, municipio, bairro, foto, local)
       values ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($7,$8), 4326)::geography) returning id),
     h as (insert into historico (ocorrencia, estado, nota) select id, 'Aberta', 'Portal do cidadão' from nova)
     insert into contactos select id, $9::text, $10::text, $11::text from nova`,
    [id, d.categoria, descricao, d.municipio, bairro, foto, gps ? d.lng : null, gps ? d.lat : null, nome, email, telefone]);
  // Demonstração: nenhum e-mail é enviado
  return Response.json({ id, email }, { status: 201 });
}