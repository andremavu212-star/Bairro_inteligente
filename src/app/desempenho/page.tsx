"use client";
import { useEffect, useState } from "react";

type L = { municipio: string; total: number; resolvidas: number; no_prazo: number; com_prazo: number; horas: number | null };

export default function Desempenho() {
  const [linhas, setLinhas] = useState<L[]>([]);
  useEffect(() => {
    fetch("/api/desempenho").then(async (r) => { if (r.ok) setLinhas(await r.json()); });
  }, []);
  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">Desempenho operacional</h1>
      <div className="overflow-x-auto border border-linha bg-white">
        <table className="w-full text-left">
          <thead><tr>{["Município", "Pedidos", "Resolvidos", "Resolvidos no prazo", "Tempo médio (horas)"].map((t) => <th key={t} className="p-3">{t}</th>)}</tr></thead>
          <tbody className="divide-y divide-linha">
            {linhas.map((l) => (
              <tr key={l.municipio}>
                <td className="p-3 font-semibold">{l.municipio}</td>
                <td className="p-3">{l.total}</td>
                <td className="p-3">{l.resolvidas}</td>
                <td className="p-3">{l.com_prazo ? `${l.no_prazo} de ${l.com_prazo}` : "sem dados"}</td>
                <td className="p-3">{l.horas ?? "sem dados"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {linhas.length === 0 && <p className="text-suave">Ainda não há pedidos.</p>}
    </div>
  );
}