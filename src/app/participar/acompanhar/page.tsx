"use client";
import { useState } from "react";
import { Topo } from "@/components/portal/Topo";

type P = { categoria: string; estado: string; etapas: { estado: string; data: string }[] };
const fases = ["Recebido", "Em análise", "Em resolução", "Resolvido"];
const fase: Record<string, number> = { "Aberta": 0, "Em validação": 1, "Validada": 1, "Atribuída": 2, "Em execução": 2, "Suspensa": 2, "Em verificação": 2, "Reaberta": 2, "Resolvida": 3 };

export default function Acompanhar() {
  const [p, setP] = useState<P>();
  const [ref, setRef] = useState("");
  const [erro, setErro] = useState("");
  const [resposta, setResposta] = useState("");

  async function procurar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setP(undefined);
    setErro("");
    setResposta("");
    const r = await fetch(`/api/acompanhar?ref=${encodeURIComponent(ref)}`).catch(() => null);
    if (r?.ok) setP(await r.json());
    else setErro(r?.status === 404 ? "Referência não encontrada. Confirma se está correcta." : "Serviço indisponível.");
  }
  async function avaliar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const corpo = { ref, ...Object.fromEntries(new FormData(e.currentTarget)) };
    const r = await fetch("/api/avaliar", { method: "POST", body: JSON.stringify(corpo) });
    setResposta(r.ok ? "Obrigado pela tua avaliação." : (await r.json()).erro);
  }

  return (
    <div className="space-y-5">
      <Topo titulo="Acompanhar pedido" texto="Escreve a referência do teu pedido.">
        <form onSubmit={procurar} className="flex gap-2">
          <input value={ref} onChange={(e) => { setRef(e.target.value); setP(undefined); }} required aria-label="Referência" placeholder="OCO-..." className="w-full bg-white px-4 py-3 text-base text-texto" />
          <button className="bg-ocre px-6 font-semibold text-azul-escuro">Consultar</button>
        </form>
      </Topo>
      {erro && <p role="alert" className="text-critico">{erro}</p>}
      {p && (
        <section className="rounded-xl border border-linha bg-white p-6">
          <h2 className="text-xl font-bold">{p.categoria}</h2>
          <p>Estado actual: <b>{p.estado}</b></p>
          {p.estado !== "Rejeitada" && (
            <ol className="my-5 grid grid-cols-4 gap-2">
              {fases.map((f, i) => <li key={f} className={`border-t-4 pt-2 ${i <= (fase[p.estado] ?? 0) ? "border-azul font-semibold" : "border-linha text-suave"}`}>{f}</li>)}
            </ol>
          )}
          {p.etapas.map((x, i) => <p key={i} className="flex justify-between border-t border-linha py-2"><span>{x.estado}</span><span className="text-suave">{x.data}</span></p>)}
        </section>
      )}
      {p?.estado === "Resolvida" && (
        <form onSubmit={avaliar} className="space-y-3 rounded-xl border border-linha bg-white p-6">
          <h2 className="text-lg font-bold">O problema ficou resolvido?</h2>
          <label className="mr-5"><input type="radio" name="resolvido" value="sim" required /> Sim</label>
          <label><input type="radio" name="resolvido" value="nao" /> Não</label>
          <select name="estrelas" required aria-label="Nota" className="block w-full border border-linha px-3 py-2.5">
            <option value="">Dá uma nota ao serviço</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} de 5</option>)}
          </select>
          <textarea name="comentario" maxLength={500} placeholder="Comentário (opcional)" className="w-full border border-linha px-3 py-2.5" />
          <button className="bg-azul px-6 py-2.5 font-semibold text-white">Enviar avaliação</button>
          {resposta && <p role="status" className="font-semibold">{resposta}</p>}
        </form>
      )}
    </div>
  );
}