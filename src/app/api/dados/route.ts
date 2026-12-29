import { db, utilizador } from "@/lib/servidor";
import { municipios } from "@/lib/fluxo";

const colecoes = ["bairros", "activos", "inspeccoes", "obras", "riscos", "avisos", /* ANCORA:colecoes */];
// Só estes campos saem para o público
const publicos: Record<string, string[]> = {
  avisos: ["id", "titulo", "texto", "data"],
  activos: ["id", "nome", "categoria", "bairro", "estado"],
  obras: ["id", "nome", "bairro", "prazo", "verificado"],
};
const erro = (m: string, status: number) => Response.json({ erro: m }, { status });
type Item = Record<string, unknown> & { id: string };

export async function GET(req: Request) {
  const c = new URL(req.url).searchParams.get("c") ?? "";
  if (!colecoes.includes(c)) return erro("Colecção inválida", 400);
  const u = await utilizador();
  if (!u && !publicos[c]) return erro("Sem sessão", 401);
  const r = await db.query(
    `select dados from registos where colecao = $1 and ($2::text is null or municipio is null or municipio = $2)
     order by criado ${c === "avisos" ? "desc" : "asc"}`, [c, u?.municipio ?? null]);
  const lista = r.rows.map((x) => x.dados as Item);
  return Response.json(u ? lista : lista.map((d) => Object.fromEntries(publicos[c].map((k) => [k, d[k]]))));
}

export async function POST(req: Request) {
  const u = await utilizador();
  if (!u) return erro("Sem sessão. Inicia sessão novamente.", 401);
  const corpo = await req.json().catch(() => null);
  const c = String(corpo?.c ?? "");
  const guardar: Item[] = Array.isArray(corpo?.guardar) ? corpo.guardar : [];
  const apagar: string[] = Array.isArray(corpo?.apagar) ? corpo.apagar : [];
  if (!colecoes.includes(c) || guardar.length > 200 || apagar.length > 200) return erro("Pedido inválido", 400);
  if (!u.municipio && (u.perfil !== "Governo" || c !== "avisos")) return erro("O teu perfil não permite esta acção", 403);
  const permitidas: Record<string, string[]> = { "Técnico": ["activos", "inspeccoes"], "Fiscal": ["obras"] };
  if (permitidas[u.perfil] && !permitidas[u.perfil].includes(c)) return erro("O teu perfil não permite esta acção", 403);
  if (apagar.length && c !== "avisos") return erro("Estes registos não podem ser eliminados", 403);

  const cliente = await db.connect();
  const auditar = (id: string, accao: string) =>
    cliente.query("insert into auditoria (utilizador, colecao, registo, accao) values ($1,$2,$3,$4)", [u.id, c, id, accao]);
  try {
    await cliente.query("begin");
    for (const item of guardar) {
      const texto = JSON.stringify(item);
      if (typeof item?.id !== "string" || item.id.length > 60 || texto.length > 20000) throw new Error("Registo inválido");
      let municipio: string | null = c === "avisos" ? u.municipio : null;
      if (c === "inspeccoes") {
        const a = await cliente.query("select municipio from registos where colecao = 'activos' and id = $1", [item.activo]);
        municipio = a.rows[0]?.municipio ?? null;
      } else if (c !== "avisos") {
        const sufixo = String(item.bairro ?? "").includes(", ") ? String(item.bairro).split(", ").pop() : null; if (sufixo && item.municipio && item.municipio !== sufixo) throw new Error("O bairro é de outro município"); municipio = String(item.municipio ?? sufixo);
      }
      if (c !== "avisos" && (!municipio || !municipios.includes(municipio))) throw new Error("Município inválido");
      if (u.municipio && municipio !== u.municipio) throw new Error("Fora do teu município");
      const r = await cliente.query(
        `insert into registos (colecao, id, municipio, dados) values ($1,$2,$3,$4)
         on conflict (colecao, id) do update set municipio = excluded.municipio, dados = excluded.dados
         where $5::text is null or registos.municipio = $5
         returning (xmax = 0) as novo`, [c, item.id, municipio, texto, u.municipio]);
      if (!r.rowCount) throw new Error("Sem permissão para este registo");
      await auditar(item.id, r.rows[0].novo ? "Criado" : "Alterado");
    }
    for (const id of apagar) {
      const r = await cliente.query("delete from registos where colecao = $1 and id = $2 and municipio is not distinct from $3", [c, id, u.municipio]);
      if (!r.rowCount) throw new Error("Só podes retirar os teus avisos"); await auditar(id, "Removido");
    }
    await cliente.query("commit");
    return Response.json({ ok: true });
  } catch (e) {
    await cliente.query("rollback");
    return erro(e instanceof Error ? e.message : "Erro ao guardar", 400);
  } finally {
    cliente.release();
  }
}