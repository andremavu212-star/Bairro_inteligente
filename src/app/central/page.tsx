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