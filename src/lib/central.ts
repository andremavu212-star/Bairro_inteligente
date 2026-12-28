"use client";
import { useCallback, useEffect, useState } from "react";

export type Pedido = {
  id: string; categoria: string; descricao: string; municipio: string; bairro: string; estado: string;
  prioridade: string | null; prazo: string | null; responsavel: string | null;
  lat: number | null; lng: number | null; tem_foto: boolean; historico: string[] | null;
};

export function useCentral() {
  const [lista, setLista] = useState<Pedido[]>([]);
  const carregar = useCallback(() => {
    fetch("/api/ocorrencias", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) location.href = "/entrar";
      else if (r.ok) setLista(await r.json());
    });
  }, []);
  useEffect(() => carregar(), [carregar]);
  async function alterar(corpo: object) {
    const r = await fetch("/api/ocorrencias", { method: "PATCH", body: JSON.stringify(corpo) });
    if (!r.ok) alert((await r.json()).erro);
    carregar();
  }
  return { lista, carregar, alterar };
}

export const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda" }).format(new Date());