"use client";
import { useEffect, useState } from "react";

type Linha = { municipio: string; total: number; abertas: number };

export function ResumoCentral() {
  const [linhas, setLinhas] = useState<Linha[]>([]);
  useEffect(() => {
    fetch("/api/resumo").then(async (r) => { if (r.ok) setLinhas(await r.json()); });
  }, []);
  return (
    <section>
      <h2 className="mb-3 font-semibold">Pedidos na base de dados central</h2>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {linhas.length === 0 && <li className="p-4 text-suave">Sem pedidos.</li>}
        {linhas.map((l) => <li key={l.municipio} className="flex justify-between px-5 py-3"><b>{l.municipio}</b><span>{l.abertas} por fechar, {l.total} no total</span></li>)}
      </ul>
    </section>
  );
}