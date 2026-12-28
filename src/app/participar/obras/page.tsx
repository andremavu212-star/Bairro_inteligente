"use client";
import { useGuardado } from "@/lib/store";

type Obra = { id: string; nome: string; bairro: string; prazo: string; verificado: number };
const vazio: Obra[] = [];

export default function ObrasPublicas() {
  const [obras] = useGuardado("obras", vazio);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Obras no teu bairro</h1>
      {obras.length === 0 && <p className="text-suave">Não há obras publicadas.</p>}
      {obras.map((o) => (
        <article key={o.id} className="border border-linha bg-white p-4">
          <b>{o.nome}</b>
          <p className="text-suave">{o.bairro}. Prazo: {o.prazo}</p>
          <progress value={o.verificado} max={100} /> {o.verificado}% verificado
        </article>
      ))}
    </div>
  );
}