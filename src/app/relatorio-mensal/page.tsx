"use client";
import { useState } from "react";
import { Consulta } from "@/components/Consulta";

export default function Mensal() {
  const [mes, setMes] = useState(() => new Date().toISOString().slice(0, 7));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Relatório mensal de pedidos</h1>
      <p className="text-suave">Período: {mes}. Fonte: registos do Bairro Inteligente. Conta os pedidos criados no mês, com o estado actual.</p>
      <div className="flex gap-3 print:hidden">
        <input type="month" aria-label="Mês" value={mes} onChange={(e) => setMes(e.target.value)} className="border border-linha bg-white px-3 py-2" />
        <button onClick={() => window.print()} className="bg-azul px-5 py-2 text-white">Imprimir ou guardar PDF</button>
      </div>
      <Consulta url={`/api/gestao?vista=mensal&mes=${mes}`} colunas={[["municipio", "Município"], ["categoria", "Categoria"], ["total", "Pedidos"], ["resolvidos", "Resolvidos"]]} />
    </div>
  );
}