"use client";
import { useMemo, useSyncExternalStore } from "react";

const ouvintes = new Set<() => void>();
function subscrever(f: () => void) {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
}

export type Registo = { data: string; chave: string; accao: string; item: string };

function auditar(chave: string, antes: unknown[], depois: unknown[]) {
  if (chave.startsWith("fotos-")) return;
  const mapa = (l: unknown[]) => new Map((l as { id: string }[]).map((x) => [x.id, JSON.stringify(x)]));
  const a = mapa(antes), d = mapa(depois);
  const novos: Registo[] = [];
  const data = new Date().toLocaleString("pt-PT");
  d.forEach((v, item) => { if (a.get(item) !== v) novos.push({ data, chave, item, accao: a.has(item) ? "Alterado" : "Criado" }); });
  a.forEach((_, item) => { if (!d.has(item)) novos.push({ data, chave, item, accao: "Removido" }); });
  const anteriores = JSON.parse(localStorage.getItem("auditoria") ?? "[]");
  localStorage.setItem("auditoria", JSON.stringify([...novos, ...anteriores].slice(0, 500)));
}

export function useGuardado<T>(chave: string, inicial: T[]) {
  const texto = useSyncExternalStore(subscrever, () => localStorage.getItem(chave), () => null);
  const lista = useMemo<T[]>(() => (texto ? JSON.parse(texto) : inicial), [texto, inicial]);
  function guardar(nova: T[]) {
    const antes = JSON.parse(localStorage.getItem(chave) ?? "[]");
    localStorage.setItem(chave, JSON.stringify(nova));
    auditar(chave, antes, nova);
    ouvintes.forEach((f) => f());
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
export const codigo = (prefixo: string, n: number) => `${prefixo}-${String(n + 1).padStart(6, "0")}`;
export const campo = "w-full border border-linha bg-white px-3 py-2";
export const botao = "bg-azul px-4 py-2 font-medium text-white hover:bg-azul-escuro";