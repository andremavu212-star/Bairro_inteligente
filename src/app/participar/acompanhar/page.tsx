"use client";
import { useState } from "react";

type P = { categoria: string; estado: string; etapas: { estado: string; data: string }[] };

export default function Acompanhar() {
  const [pedido, setPedido] = useState<P>();
  const [erro, setErro] = useState("");
  async function procurar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ref = String(new FormData(e.currentTarget).get("ref"));
    setErro("");
    setPedido(undefined);
    const r = await fetch(`/api/acompanhar?ref=${encodeURIComponent(ref)}`).catch(() => null);
    if (r?.ok) setPedido(await r.json());
    else setErro(r?.status === 404 ? "Referência não encontrada." : "Serviço indisponível.");
  }
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <form onSubmit={procurar} className="space-y-3 rounded-xl border border-linha bg-white p-6">
        <h1 className="text-2xl font-bold">Acompanhar pedido</h1>
        <input name="ref" required placeholder="Referência (OCO-...)" className="w-full border border-linha bg-fundo px-3 py-2.5" />
        <button className="w-full bg-azul py-2.5 font-semibold text-white hover:bg-azul-escuro">Consultar</button>
        {erro && <p role="alert" className="text-critico">{erro}</p>}
      </form>
      {pedido && (
        <section className="rounded-xl border border-linha bg-white p-6">
          <h2 className="text-lg font-bold">{pedido.categoria}</h2>
          <p className="mb-4 text-suave">Estado actual: <b className="text-texto">{pedido.estado}</b></p>
          <ol className="space-y-3 border-l-2 border-azul pl-4">
            {pedido.etapas.map((x, i) => <li key={i}><b className="block">{x.estado}</b><span className="text-suave">{x.data}</span></li>)}
          </ol>
        </section>
      )}
    </div>
  );
}