"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";

export default function Acompanhar() {
  const [resultado, setResultado] = useState("");
  async function procurar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ref = String(new FormData(e.currentTarget).get("ref"));
    const r = await fetch(`/api/acompanhar?ref=${encodeURIComponent(ref)}`);
    if (r.ok) {
      const o = await r.json();
      setResultado(`${o.categoria}: ${o.estado}`);
    } else setResultado(r.status === 404 ? "Referência não encontrada." : "Serviço indisponível.");
  }
  return (
    <form onSubmit={procurar} className="max-w-xl space-y-3">
      <h1 className="text-xl font-semibold">Acompanhar pedido</h1>
      <input name="ref" required placeholder="Escreve a tua referência" className={campo} />
      <button className={botao}>Consultar</button>
      {resultado && <p role="status" className="font-semibold">{resultado}</p>}
    </form>
  );
}