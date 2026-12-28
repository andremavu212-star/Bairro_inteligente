"use client";
import { useState } from "react";
import Link from "next/link";
import { useGuardado, semBairros, semActivos, semOcorrencias, campo } from "@/lib/store";

export default function Pesquisa() {
  const [bairros] = useGuardado("bairros", semBairros);
  const [activos] = useGuardado("activos", semActivos);
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  const [q, setQ] = useState("");
  const tudo = [
    ...bairros.map((b) => ({ id: b.id, texto: `Bairro: ${b.nome}, ${b.municipio}`, href: "/territorio" })),
    ...activos.map((a) => ({ id: a.id, texto: `Activo: ${a.nome}, ${a.bairro}`, href: `/infraestruturas/${a.id}` })),
    ...ocorrencias.map((o) => ({ id: o.id, texto: `Ocorrência: ${o.categoria}, ${o.bairro}`, href: "/ocorrencias" })),
  ];
  const achados = q.length < 2 ? [] : tudo.filter((x) => `${x.id} ${x.texto}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Pesquisa</h1>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, código ou bairro (mínimo 2 letras)" className={campo} />
      <ul className="divide-y divide-linha border border-linha bg-white">
        {achados.map((x) => <li key={x.id} className="px-5 py-3"><Link href={x.href} className="text-azul hover:underline">{x.texto}</Link> <span className="text-suave">{x.id}</span></li>)}
        {achados.length === 0 && <li className="px-5 py-3 text-suave">Sem resultados.</li>}
      </ul>
    </div>
  );
}