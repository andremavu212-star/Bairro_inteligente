"use client";
import { useGuardado, type Registo } from "@/lib/store";

const vazio: Registo[] = [];

export default function Auditoria() {
  const [registos] = useGuardado("auditoria", vazio);
  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold">Auditoria</h1>
      <p className="text-suave">Registo local de demonstração. A auditoria com utilizador responsável exige o backend.</p>
      <div className="overflow-x-auto border border-linha bg-white">
        <table className="w-full text-left">
          <thead><tr>{["Data", "Área", "Acção", "Registo"].map((t) => <th key={t} className="p-3">{t}</th>)}</tr></thead>
          <tbody className="divide-y divide-linha">
            {registos.map((r, i) => <tr key={i}><td className="p-3">{r.data}</td><td className="p-3">{r.chave}</td><td className="p-3">{r.accao}</td><td className="p-3">{r.item}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}