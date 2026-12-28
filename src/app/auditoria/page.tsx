"use client";
import { useEffect, useState } from "react";

type R = { id: number; data: string; email: string; colecao: string; accao: string; registo: string };

export default function Auditoria() {
  const [lista, setLista] = useState<R[]>([]);
  const [erro, setErro] = useState("");
  useEffect(() => {
    fetch("/api/auditoria").then(async (r) => {
      const d = await r.json();
      if (r.ok) setLista(d);
      else setErro(d.erro);
    });
  }, []);
  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">Auditoria</h1>
      {erro && <p className="text-critico">{erro}</p>}
      <div className="overflow-x-auto border border-linha bg-white">
        <table className="w-full text-left">
          <thead><tr>{["Data", "Utilizador", "Área", "Acção", "Registo"].map((t) => <th key={t} className="p-3">{t}</th>)}</tr></thead>
          <tbody className="divide-y divide-linha">
            {lista.map((r) => <tr key={r.id}><td className="p-3">{r.data}</td><td className="p-3">{r.email}</td><td className="p-3">{r.colecao}</td><td className="p-3">{r.accao}</td><td className="p-3">{r.registo}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}