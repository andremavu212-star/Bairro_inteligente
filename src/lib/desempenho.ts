"use client";
import { useEffect, useState } from "react";

export type Linha = { id: string; categoria: string; municipio: string; bairro: string; estado: string; lat: number | null; lng: number | null; horas: number | null; estrelas: number | null; resolvido: boolean | null };

export function useDesempenho() {
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [nota, setNota] = useState("A carregar...");
  useEffect(() => {
    fetch("/api/desempenho", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) location.href = "/entrar";
      else if (r.ok) { setLinhas(await r.json()); setNota(""); }
      else setNota("Não foi possível carregar os dados.");
    }).catch(() => setNota("Sem ligação ao servidor."));
  }, []);
  return { linhas, nota };
}