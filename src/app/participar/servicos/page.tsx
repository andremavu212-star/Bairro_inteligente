"use client";
import { useState } from "react";
import { useGuardado, semActivos, campo } from "@/lib/store";

export default function Servicos() {
  const [activos] = useGuardado("activos", semActivos);
  const [procura, setProcura] = useState("");
  const visiveis = activos.filter((a) => !["Retirado", "Inactivo"].includes(a.estado) && `${a.nome} ${a.categoria} ${a.bairro}`.toLowerCase().includes(procura.toLowerCase()));
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Serviços e equipamentos</h1>
      <input value={procura} onChange={(e) => setProcura(e.target.value)} placeholder="Procurar escola, água, bairro..." className={campo} />
      {visiveis.length === 0 && <p className="text-suave">Sem resultados.</p>}
      <ul className="divide-y divide-linha border border-linha bg-white">
        {visiveis.map((a) => <li key={a.id} className="p-4"><b>{a.nome}</b><p className="text-suave">{a.categoria}, {a.bairro}. Estado: {a.estado}</p></li>)}
      </ul>
    </div>
  );
}