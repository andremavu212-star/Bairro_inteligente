$ErrorActionPreference = "Stop"
if (-not (Test-Path "scripts\ancora.ps1")) { throw "Executa dentro da pasta do projecto." }
. .\scripts\ancora.ps1
$utf8 = New-Object Text.UTF8Encoding $false

function Write-Ficheiro($Caminho, $Conteudo) {
  $completo = Join-Path (Get-Location).Path $Caminho
  [IO.Directory]::CreateDirectory((Split-Path $completo)) | Out-Null
  [IO.File]::WriteAllText($completo, $Conteudo, $utf8)
  Write-Host "OK  $Caminho" -ForegroundColor Green
}

# 1. Ligação ao Supabase
$url = (Read-Host "Cola o endereço Session pooler").Trim()
$marca = [regex]::Match($url, "\[YOUR[^\]]*PASSWORD\]").Value
if ($url -notmatch "^postgres.*pooler\.supabase\.com:5432" -or -not $marca) { throw "Cola o endereço Session pooler sem o alterar." }
$segura = Read-Host "Palavra-passe da base de dados" -AsSecureString
$senha = [uri]::EscapeDataString([Net.NetworkCredential]::new('', $segura).Password)
$url = $url.Split('?')[0].Replace($marca, $senha) + "?sslmode=no-verify"
Write-Ficheiro ".env.local" "DATABASE_URL=$url`n"

npm install pg@8 --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw "Falhou a instalação do pg." }
npm install -D "@types/pg@8" --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw "Falhou a instalação dos tipos." }

# 2. Base de dados
Write-Ficheiro "scripts\criar-tabelas.mjs" @'
import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(`
create extension if not exists postgis with schema extensions;
create table if not exists utilizadores (id serial primary key, email text unique not null, senha text not null, municipio text);
create table if not exists sessoes (token text primary key, utilizador int not null references utilizadores, expira timestamptz not null);
create table if not exists ocorrencias (
  id text primary key, categoria text not null, descricao text not null,
  municipio text not null, bairro text not null, foto text,
  local extensions.geography(point, 4326), estado text not null default 'Aberta',
  criada timestamptz not null default now());
create table if not exists historico (
  id serial primary key, ocorrencia text not null references ocorrencias,
  estado text not null, nota text not null, utilizador int references utilizadores,
  data timestamptz not null default now());
alter table utilizadores enable row level security;
alter table sessoes enable row level security;
alter table ocorrencias enable row level security;
alter table historico enable row level security;
`);
await db.end();
console.log("Tabelas prontas.");
'@

Write-Ficheiro "scripts\criar-utilizador.mjs" @'
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import pg from "pg";

const r = createInterface({ input: process.stdin, output: process.stdout });
const email = (await r.question("E-mail para entrar: ")).trim().toLowerCase();
const senha = await r.question("Palavra-passe (mínimo 10, fica visível): ");
const municipio = (await r.question("Município (vazio = toda a província): ")).trim() || null;
r.close();
if (!email || senha.length < 10) throw new Error("Dados inválidos.");
const sal = randomBytes(16).toString("hex");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query("insert into utilizadores (email, senha, municipio) values ($1,$2,$3) on conflict (email) do update set senha = $2, municipio = $3", [email, `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`, municipio]);
await db.end();
console.log("Utilizador pronto.");
'@

# 3. Servidor e API
Write-Ficheiro "src\lib\fluxo.ts" @'
export const municipios = ["Catete", "Sequele", "Calumbo", "Cabiri", "Bom Jesus", "Cabo Ledo", "Quiçama"];
export const categorias = ["Falta de água", "Avaria de iluminação", "Acumulação de resíduos", "Saneamento", "Estrada danificada", "Drenagem", "Outro"];
export const seguinte: Record<string, string[]> = {
  "Aberta": ["Em validação"], "Em validação": ["Validada", "Rejeitada"], "Validada": ["Atribuída"],
  "Atribuída": ["Em execução"], "Em execução": ["Em verificação"], "Em verificação": ["Resolvida", "Em execução"],
  "Resolvida": ["Reaberta"], "Reaberta": ["Atribuída"],
};
'@

Write-Ficheiro "src\lib\servidor.ts" @'
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { Pool } from "pg";

export const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
export const resumo = (t: string) => createHash("sha256").update(t).digest("hex");

export async function utilizador() {
  const t = (await cookies()).get("sessao")?.value;
  if (!t) return null;
  const r = await db.query("select u.id, u.municipio from sessoes s join utilizadores u on u.id = s.utilizador where s.token = $1 and s.expira > now()", [resumo(t)]);
  return (r.rows[0] as { id: number; municipio: string | null }) ?? null;
}
'@

Write-Ficheiro "src\app\api\sessao\route.ts" @'
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, resumo } from "@/lib/servidor";

export async function POST(req: Request) {
  const d = await req.json().catch(() => null);
  const r = await db.query("select id, senha from utilizadores where email = $1", [String(d?.email ?? "").toLowerCase()]);
  const [sal, hash] = (r.rows[0]?.senha ?? "x:00").split(":");
  const dado = scryptSync(String(d?.senha ?? ""), sal, 64);
  const certo = Buffer.from(hash, "hex");
  if (certo.length !== dado.length || !timingSafeEqual(certo, dado)) return Response.json({ erro: "Credenciais inválidas" }, { status: 401 });
  const token = randomBytes(32).toString("hex");
  await db.query("insert into sessoes values ($1, $2, now() + interval '8 hours')", [resumo(token), r.rows[0].id]);
  (await cookies()).set("sessao", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 28800 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  const c = await cookies();
  await db.query("delete from sessoes where token = $1", [resumo(c.get("sessao")?.value ?? "")]);
  c.delete("sessao");
  return Response.json({ ok: true });
}
'@

Write-Ficheiro "src\app\api\ocorrencias\route.ts" @'
import { randomBytes } from "node:crypto";
import { db, utilizador } from "@/lib/servidor";
import { categorias, municipios, seguinte } from "@/lib/fluxo";

const erro = (m: string, status: number) => Response.json({ erro: m }, { status });

export async function GET() {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const r = await db.query(
    `select o.id, o.categoria, o.descricao, o.municipio, o.bairro, o.estado, o.foto,
       (select json_agg(concat(to_char(h.data at time zone 'Africa/Luanda', 'DD/MM/YYYY HH24:MI'), ' ', h.estado, '. ', h.nota, ' (', coalesce(x.email, 'cidadão'), ')') order by h.id)
        from historico h left join utilizadores x on x.id = h.utilizador where h.ocorrencia = o.id) as historico
     from ocorrencias o where $1::text is null or o.municipio = $1 order by o.criada desc limit 100`, [u.municipio]);
  return Response.json(r.rows);
}

export async function POST(req: Request) {
  const d = await req.json().catch(() => null);
  const bairro = String(d?.bairro ?? "").trim(), descricao = String(d?.descricao ?? "").trim();
  const foto = d?.foto ? String(d.foto) : null;
  if (!categorias.includes(d?.categoria) || !municipios.includes(d?.municipio) || !bairro || bairro.length > 100 || !descricao || descricao.length > 2000) return erro("Dados inválidos", 400);
  if (foto && (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 600000)) return erro("Fotografia inválida", 400);
  const id = `OCO-${randomBytes(6).toString("hex").toUpperCase()}`;
  const gps = Number.isFinite(d.lat) && Number.isFinite(d.lng);
  await db.query(
    `with nova as (
       insert into ocorrencias (id, categoria, descricao, municipio, bairro, foto, local)
       values ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($7,$8), 4326)::geography) returning id)
     insert into historico (ocorrencia, estado, nota) select id, 'Aberta', 'Portal do cidadão' from nova`,
    [id, d.categoria, descricao, d.municipio, bairro, foto, gps ? d.lng : null, gps ? d.lat : null]);
  return Response.json({ id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const u = await utilizador();
  if (!u) return erro("Sem sessão", 401);
  const d = await req.json().catch(() => null);
  const nota = String(d?.nota ?? "").trim();
  if (!nota) return erro("Justificação obrigatória", 400);
  const actual = await db.query("select estado from ocorrencias where id = $1 and ($2::text is null or municipio = $2)", [d.id, u.municipio]);
  const antes = actual.rows[0]?.estado;
  if (!seguinte[antes]?.includes(d.estado)) return erro("Alteração não permitida", 403);
  const r = await db.query(
    `with alterada as (update ocorrencias set estado = $1::text where id = $2 and estado = $3 returning id)
     insert into historico (ocorrencia, estado, nota, utilizador) select id, $1::text, $4::text, $5::int from alterada`,
    [d.estado, d.id, antes, nota, u.id]);
  return r.rowCount ? Response.json({ ok: true }) : erro("Já foi alterada. Actualiza a página.", 409);
}
'@

Write-Ficheiro "src\app\api\acompanhar\route.ts" @'
import { db } from "@/lib/servidor";

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim().toUpperCase() ?? "";
  const r = await db.query("select categoria, estado from ocorrencias where id = $1", [ref]);
  return r.rows[0] ? Response.json(r.rows[0]) : Response.json({ erro: "Não encontrada" }, { status: 404 });
}
'@

# 4. Páginas
Write-Ficheiro "src\app\entrar\page.tsx" @'
"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";

export default function Entrar() {
  const [erro, setErro] = useState("");
  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = await fetch("/api/sessao", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    if (r.ok) location.href = "/central";
    else setErro(r.status === 401 ? "E-mail ou palavra-passe incorrectos." : "Erro no servidor.");
  }
  return (
    <form onSubmit={entrar} className="mx-auto max-w-sm space-y-3 border border-linha bg-white p-6">
      <h1 className="text-xl font-semibold">Entrar</h1>
      <input name="email" type="email" required placeholder="E-mail" className={campo} />
      <input name="senha" type="password" required placeholder="Palavra-passe" className={campo} />
      <button className={botao}>Entrar</button>
      {erro && <p role="alert" className="text-critico">{erro}</p>}
    </form>
  );
}
'@

Write-Ficheiro "src\app\central\page.tsx" @'
"use client";
import { useCallback, useEffect, useState } from "react";
import { seguinte } from "@/lib/fluxo";

type O = { id: string; categoria: string; descricao: string; municipio: string; bairro: string; estado: string; foto: string | null; historico: string[] };

export default function Central() {
  const [lista, setLista] = useState<O[]>([]);
  const carregar = useCallback(() => {
    fetch("/api/ocorrencias").then(async (r) => {
      if (r.status === 401) location.href = "/entrar";
      else if (r.ok) setLista(await r.json());
    });
  }, []);
  useEffect(() => carregar(), [carregar]);

  async function mudar(id: string, estado: string) {
    const nota = window.prompt(`Justificação ou responsável para "${estado}":`)?.trim();
    if (!nota) return;
    const r = await fetch("/api/ocorrencias", { method: "PATCH", body: JSON.stringify({ id, estado, nota }) });
    if (!r.ok) alert((await r.json()).erro);
    carregar();
  }
  async function sair() {
    await fetch("/api/sessao", { method: "DELETE" });
    location.href = "/entrar";
  }

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-semibold">Central de ocorrências</h1>
        <button onClick={sair} className="text-azul">Terminar sessão</button>
      </div>
      {lista.length === 0 && <p className="text-suave">Sem ocorrências.</p>}
      {lista.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-4">
          <p><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}, {o.municipio}</span> <span className="bg-azul-claro px-2">{o.estado}</span></p>
          <p>{o.descricao}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {o.foto && <img src={o.foto} alt="Fotografia enviada" className="h-32" />}
          <div className="flex gap-2">{seguinte[o.estado]?.map((s) => <button key={s} onClick={() => mudar(o.id, s)} className="border border-azul px-3 py-1 text-azul">{s}</button>)}</div>
          <details className="text-suave"><summary>Histórico</summary>{o.historico?.map((h, i) => <p key={i}>{h}</p>)}</details>
        </article>
      ))}
    </div>
  );
}
'@

Write-Ficheiro "src\app\participar\comunicar\page.tsx" @'
"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";
import { categorias, municipios } from "@/lib/fluxo";

async function reduzir(ficheiro: File) {
  const img = await createImageBitmap(ficheiro);
  const escala = Math.min(1, 800 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  return tela.toDataURL("image/jpeg", 0.65);
}

export default function Comunicar() {
  const [local, setLocal] = useState<{ lat: number; lng: number }>();
  const [mensagem, setMensagem] = useState("");

  function localizar() {
    navigator.geolocation.getCurrentPosition(
      (p) => setLocal({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMensagem("Não foi possível obter a localização."));
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const f = new FormData(formulario);
    try {
      const ficheiro = f.get("foto") as File;
      const foto = ficheiro.size ? await reduzir(ficheiro) : null;
      const r = await fetch("/api/ocorrencias", { method: "POST", body: JSON.stringify({ ...Object.fromEntries(f), foto, ...local }) });
      if (!r.ok) throw new Error();
      setMensagem(`Pedido recebido. Guarda a tua referência: ${(await r.json()).id}`);
      formulario.reset();
      setLocal(undefined);
    } catch {
      setMensagem("Não foi possível enviar o pedido. Tenta novamente.");
    }
  }

  return (
    <form onSubmit={enviar} className="max-w-xl space-y-3 border border-linha bg-white p-5">
      <h1 className="text-xl font-semibold">Comunicar um problema</h1>
      <select name="categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
      <select name="municipio" className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
      <input name="bairro" required maxLength={100} placeholder="Bairro ou aldeia" className={campo} />
      <textarea name="descricao" required maxLength={2000} rows={4} placeholder="O que aconteceu e onde?" className={campo} />
      <label className="block">Fotografia (opcional)<input name="foto" type="file" accept="image/*" className="block" /></label>
      <button type="button" onClick={localizar} className="border border-azul px-3 py-1 text-azul">{local ? "Localização adicionada" : "Usar a minha localização"}</button>
      <p><button className={botao}>Enviar pedido</button></p>
      {mensagem && <p role="status" className="font-semibold">{mensagem}</p>}
    </form>
  );
}
'@

Write-Ficheiro "src\app\participar\acompanhar\page.tsx" @'
"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";

export default function Acompanhar() {
  const [resultado, setResultado] = useState("");
  async function procurar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ref = String(new FormData(e.currentTarget).get("ref"));
    const r = await fetch(`/api/acompanhar?ref=${encodeURIComponent(ref)}`);
    if (r.ok) {
      const o = await r.json();
      setResultado(`${o.categoria}: ${o.estado}`);
    } else setResultado(r.status === 404 ? "Referência não encontrada." : "Serviço indisponível.");
  }
  return (
    <form onSubmit={procurar} className="max-w-xl space-y-3">
      <h1 className="text-xl font-semibold">Acompanhar pedido</h1>
      <input name="ref" required placeholder="Escreve a tua referência" className={campo} />
      <button className={botao}>Consultar</button>
      {resultado && <p role="status" className="font-semibold">{resultado}</p>}
    </form>
  );
}
'@

# 5. Menu com âncoras
Add-NaAncora "src\config\navigation.ts" "menu" '  { nome: "Central (base de dados)", href: "/central" },'
Add-NaAncora "src\config\navigation.ts" "rotas-prontas" '  "/central",'
$side = Join-Path (Get-Location).Path "src\components\layout\Sidebar.tsx"
$t = [IO.File]::ReadAllText($side, $utf8)
if (-not $t.Contains('"/central"')) { [IO.File]::WriteAllText($side, $t.Replace('"/obras"],', '"/obras", "/central"],'), $utf8) }

# 6. Limpar o Docker, criar tabelas e utilizador
Remove-Item docker-compose.yml, db -Recurse -Force -ErrorAction SilentlyContinue
node --env-file=.env.local scripts\criar-tabelas.mjs
if ($LASTEXITCODE -ne 0) { throw "Não foi possível criar as tabelas." }
node --env-file=.env.local scripts\criar-utilizador.mjs