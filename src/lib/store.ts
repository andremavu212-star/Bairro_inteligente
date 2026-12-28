"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";

// Guardadas no Supabase; as restantes ficam no navegador
const partilhadas = ["bairros", "activos", "inspeccoes", "obras", "riscos", "avisos", "ocorrencias", /* ANCORA:partilhadas */];
const cache = new Map<string, unknown[]>();
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
let fila: Promise<void> = Promise.resolve();

function subscrever(f: () => void) {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
}

async function carregar(chave: string) {
  const central = chave === "ocorrencias";
  const r = await fetch(central ? "/api/ocorrencias" : `/api/dados?c=${chave}`, { cache: "no-store" });
  if (!r.ok) return;
  const d = await r.json();
  cache.set(chave, central ? d.map((o: Ocorrencia & { municipio: string }) => ({ ...o, bairro: `${o.bairro}, ${o.municipio}` })) : d);
  avisar();
}

function enviar(chave: string, antes: unknown[], depois: unknown[]) {
  const mapa = (l: unknown[]) => new Map((l as { id: string }[]).map((x) => [x.id, x]));
  const a = mapa(antes), d = mapa(depois);
  const guardar = [...d.values()].filter((x) => JSON.stringify(a.get(x.id)) !== JSON.stringify(x));
  const apagar = [...a.keys()].filter((id) => !d.has(id));
  // Um pedido de cada vez, para manter a ordem das alterações
  fila = fila.then(async () => {
    const r = await fetch("/api/dados", { method: "POST", body: JSON.stringify({ c: chave, guardar, apagar }) });
    if (!r.ok) {
      alert((await r.json()).erro);
      await carregar(chave);
    }
  }).catch(() => alert("Sem ligação. A alteração não foi guardada."));
}

export function useGuardado<T>(chave: string, inicial: T[]) {
  const remota = partilhadas.includes(chave);
  const texto = useSyncExternalStore(subscrever, () => (remota ? null : localStorage.getItem(chave)), () => null);
  const servidor = useSyncExternalStore(subscrever, () => cache.get(chave), () => undefined);
  useEffect(() => { if (remota) carregar(chave).catch(() => {}); }, [chave, remota]);
  const lista = useMemo<T[]>(
    () => (remota ? ((servidor as T[]) ?? inicial) : texto ? JSON.parse(texto) : inicial),
    [remota, servidor, texto, inicial]);
  function guardar(nova: T[]) {
    if (chave === "ocorrencias") return; // alteram-se apenas pela API própria
    if (remota) {
      const antes = cache.get(chave) ?? [];
      cache.set(chave, nova);
      enviar(chave, antes, nova);
    } else localStorage.setItem(chave, JSON.stringify(nova));
    avisar();
  }
  return [lista, guardar] as const;
}

export type Bairro = { id: string; nome: string; municipio: string; comuna: string };
export type Activo = { id: string; nome: string; categoria: string; bairro: string; estado: string; historico: string[] };
export type Ocorrencia = { id: string; categoria: string; descricao: string; bairro: string; estado: string; historico: string[] };

export const semBairros: Bairro[] = [];
export const semActivos: Activo[] = [];
export const semOcorrencias: Ocorrencia[] = [];

export const agora = () => new Date().toLocaleString("pt-PT");
export const codigo = (prefixo: string, n?: number) => {
  void n; // o código é aleatório para não repetir entre utilizadores
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `${prefixo}-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
};
export const campo = "w-full border border-linha bg-white px-3 py-2";
export const botao = "bg-azul px-4 py-2 font-medium text-white hover:bg-azul-escuro";