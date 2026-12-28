"use client";
import { useState } from "react";
import { useGuardado, semBairros, semActivos } from "@/lib/store";

const dimensoes = ["Água", "Energia e iluminação", "Saneamento", "Mobilidade", "Educação", "Saúde", "Equipamentos comunitários"];

export default function Indicadores() {
  const [bairros] = useGuardado("bairros", semBairros);
  const [activos] = useGuardado("activos", semActivos);
  const [pesos, setPesos] = useState<Record<string, number>>({});

  function calcular(bairro: string) {
    let soma = 0, total = 0, cobertas = 0;
    for (const d of dimensoes) {
      const l = activos.filter((a) => a.bairro === bairro && a.categoria === d && !["Por avaliar", "Retirado"].includes(a.estado));
      if (!l.length) continue;
      const peso = pesos[d] ?? 1;
      soma += peso * (l.filter((a) => a.estado === "Funcional").length / l.length);
      total += peso;
      cobertas++;
    }
    return total ? `${Math.round((soma / total) * 100)}% (${cobertas} de ${dimensoes.length} dimensões avaliadas)` : "Não avaliado";
  }

  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold">Índice territorial</h1>
      <p className="text-suave">Percentagem de activos funcionais nas dimensões avaliadas. Os pesos são provisórios e não ficam guardados; a entidade responsável deve aprová-los.</p>
      <div className="flex flex-wrap gap-3 border border-linha bg-white p-4">
        {dimensoes.map((d) => (
          <label key={d}>{d} <input type="number" min={0} max={10} value={pesos[d] ?? 1} onChange={(e) => setPesos({ ...pesos, [d]: Number(e.target.value) })} className="w-16 border border-linha px-2" /></label>
        ))}
      </div>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {bairros.map((b) => <li key={b.id} className="flex justify-between gap-3 px-5 py-3"><b>{b.nome}, {b.municipio}</b><span>{calcular(`${b.nome}, ${b.municipio}`)}</span></li>)}
      </ul>
    </div>
  );
}