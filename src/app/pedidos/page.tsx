"use client";
import { useEffect, useState } from "react";

type P = { id: string; categoria: string; descricao: string; municipio: string; bairro: string; estado: string; nome: string; email: string; telefone: string; estrelas: number | null; resolvido: boolean | null; comentario: string | null; etapas: { estado: string; data: string }[] | null };

export default function Pedidos() {
  const [lista, setLista] = useState<P[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    fetch("/api/cidadaos", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) location.href = "/entrar";
      else if (r.ok) setLista(await r.json());
    });
  }, []);
  const visiveis = lista.filter((p) => `${p.id} ${p.nome} ${p.telefone} ${p.categoria} ${p.bairro}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">Pedidos dos cidadãos</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procurar por nome, telefone, referência ou bairro" className="w-full rounded-lg border border-linha bg-white px-3 py-2.5" />
      {visiveis.length === 0 && <p className="text-suave">Sem pedidos.</p>}
      {visiveis.map((p) => (
        <article key={p.id} className="grid gap-4 rounded-xl border border-linha bg-white p-5 md:grid-cols-[1fr_16rem]">
          <div className="space-y-2">
            <p><b className="text-base">{p.categoria}</b> <span className="rounded-full bg-azul-claro px-3 py-1">{p.estado}</span></p>
            <p className="text-suave">{p.id}, {p.bairro}, {p.municipio}</p>
            <p>{p.descricao}</p>
            {p.estrelas && (
              <p className={p.resolvido ? "text-positivo" : "font-semibold text-critico"}>
                {p.resolvido ? "Cidadão confirma a resolução" : "Cidadão diz que não ficou resolvido"}. Nota {p.estrelas} de 5. {p.comentario}
              </p>
            )}
            <details>
              <summary className="cursor-pointer text-azul">Mensagens ao cidadão (demonstração, não enviadas)</summary>
              {p.etapas?.filter((e, i, l) => e.estado !== l[i - 1]?.estado).map((e, i) => (
                <p key={i} className="mt-2 rounded-lg bg-fundo p-3">
                  <span className="block text-suave">{e.data}, para {p.email}</span>
                  O teu pedido {p.id} está no estado: {e.estado}.
                </p>
              ))}
            </details>
          </div>
          <div className="space-y-1 border-t border-linha pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
            <b className="block">{p.nome}</b>
            <a className="block text-azul" href={`tel:${p.telefone.replaceAll(" ", "")}`}>{p.telefone}</a>
            <span className="block break-all text-suave">{p.email}</span>
          </div>
        </article>
      ))}
    </div>
  );
}