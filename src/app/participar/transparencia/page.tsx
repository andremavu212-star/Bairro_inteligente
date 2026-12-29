"use client";
import { useEffect, useState } from "react";
import { Topo } from "@/components/portal/Topo";

type L = { municipio: string; total: number; resolvidos: number; abertos: number };

export default function Transparencia() {
  const [linhas, setLinhas] = useState<L[]>();
  useEffect(() => { fetch("/api/transparencia").then((r) => (r.ok ? r.json() : [])).then(setLinhas).catch(() => setLinhas([])); }, []);
  return (
    <div className="space-y-5">
      <Topo titulo="Transparência" texto="Quantos pedidos foram recebidos e resolvidos em cada município." />
      {!linhas && <p>A carregar...</p>}
      {linhas?.length === 0 && <p className="text-suave">Ainda não há dados para mostrar.</p>}
      {linhas?.map((l) => (
        <article key={l.municipio} className="rounded-xl border border-linha bg-white p-5">
          <h2 className="text-lg font-bold">{l.municipio}</h2>
          <p>{l.total} recebidos, {l.resolvidos} resolvidos, {l.abertos} em aberto</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-azul-claro"><div className="h-full bg-positivo" style={{ width: `${(l.resolvidos / l.total) * 100}%` }} /></div>
        </article>
      ))}
    </div>
  );
}