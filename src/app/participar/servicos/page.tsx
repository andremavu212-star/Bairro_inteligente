"use client";
import { useState } from "react";
import { Topo } from "@/components/portal/Topo";
import { useGuardado, semActivos } from "@/lib/store";

export default function Servicos() {
  const [activos] = useGuardado("activos", semActivos);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const base = activos.filter((a) => !["Retirado", "Inactivo"].includes(a.estado));
  const lista = base.filter((a) => (!cat || a.categoria === cat) && `${a.nome} ${a.bairro}`.toLowerCase().includes(q.toLowerCase()));
  const cor = (e: string) => e === "Funcional" ? "bg-positivo/10 text-positivo" : e === "Avariado" ? "bg-critico/10 text-critico" : "bg-aviso/10 text-aviso";
  return (
    <div className="space-y-5">
      <Topo titulo="Serviços e equipamentos" texto="Vê o que existe no teu bairro e se está a funcionar.">
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Procurar" placeholder="Nome ou bairro" className="w-full bg-white px-4 py-3 text-base text-texto" />
      </Topo>
      <div className="flex flex-wrap gap-2">
        {["", ...new Set(base.map((a) => a.categoria))].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className="border border-linha bg-white px-4 py-2 aria-pressed:bg-azul-escuro aria-pressed:text-white">{c || "Todos"}</button>)}
      </div>
      {lista.length === 0 && <p className="rounded-xl border border-linha bg-white p-8 text-center text-suave">Nenhum serviço encontrado.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {lista.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-linha bg-white p-5">
            <span><b className="block text-base">{a.nome}</b><span className="text-suave">{a.categoria}, {a.bairro}</span></span>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${cor(a.estado)}`}>{a.estado}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}