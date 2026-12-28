"use client";
import { useState } from "react";
import { useCentral } from "@/lib/central";
import { Evidencias } from "@/components/Evidencias";
import { categorias, municipios, prazos, fechados, seguinte } from "@/lib/fluxo";
import { campo, botao } from "@/lib/store";

export default function Ocorrencias() {
  const { lista, carregar, alterar } = useCentral();
  const [estado, setEstado] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [q, setQ] = useState("");
  const visiveis = lista.filter((o) => (!estado || o.estado === estado) && (!municipio || o.municipio === municipio)
    && `${o.id} ${o.categoria} ${o.bairro} ${o.descricao}`.toLowerCase().includes(q.toLowerCase()));

  async function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const r = await fetch("/api/ocorrencias", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    if (!r.ok) return alert((await r.json()).erro);
    f.reset();
    carregar();
  }
  function mudar(id: string, novo: string) {
    const nota = window.prompt(novo === "Atribuída" ? "Equipa ou técnico responsável:" : `Justificação para "${novo}":`)?.trim();
    if (nota) alterar({ id, estado: novo, nota });
  }

  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">Ocorrências</h1>
      <details className="border border-linha bg-white p-4">
        <summary className="cursor-pointer font-semibold text-azul">Registar ocorrência</summary>
        <form onSubmit={registar} className="mt-3 grid gap-3 md:grid-cols-3">
          <select name="categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
          <select name="municipio" className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
          <input name="bairro" required maxLength={100} placeholder="Bairro" className={campo} />
          <textarea name="descricao" required maxLength={2000} placeholder="Descrição" className={`${campo} md:col-span-3`} />
          <button className={`${botao} md:justify-self-start`}>Registar</button>
        </form>
      </details>
      <div className="grid gap-3 md:grid-cols-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procurar..." className={campo} />
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={campo}><option value="">Todos os estados</option>{Object.keys(seguinte).map((s) => <option key={s}>{s}</option>)}<option>Rejeitada</option></select>
        <select value={municipio} onChange={(e) => setMunicipio(e.target.value)} className={campo}><option value="">Todos os municípios</option>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
      </div>
      <p className="text-suave">{visiveis.length} de {lista.length}</p>
      {visiveis.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-4">
          <p><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}, {o.municipio}</span> <span className="rounded bg-azul-claro px-2">{o.estado}</span></p>
          <p>{o.descricao}</p><Evidencias id={o.id} />
          <p className="text-suave">Responsável: {o.responsavel ?? "por atribuir"}. Prazo: {o.prazo ?? "por definir"}.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {o.tem_foto && <img src={`/api/foto?id=${o.id}`} alt="Fotografia enviada" loading="lazy" className="h-32 rounded" />}
          {o.lat != null && <a className="block text-azul underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${o.lat}&mlon=${o.lng}#map=18/${o.lat}/${o.lng}`}>Ver local no mapa</a>}
          <div className="flex flex-wrap gap-2">
            {!fechados.includes(o.estado) && (
              <select aria-label="Prioridade" value={o.prioridade ?? ""} onChange={(e) => alterar({ id: o.id, prioridade: e.target.value })} className="border border-linha px-2 py-1">
                <option value="" disabled>Prioridade</option>{Object.keys(prazos).map((p) => <option key={p}>{p}</option>)}
              </select>
            )}
            {seguinte[o.estado]?.map((s) => <button key={s} onClick={() => mudar(o.id, s)} className="border border-azul px-3 py-1 text-azul hover:bg-azul-claro">{s}</button>)}
          </div>
          <details className="text-suave"><summary className="cursor-pointer">Histórico</summary>{o.historico?.map((h, i) => <p key={i}>{h}</p>)}</details>
        </article>
      ))}
    </div>
  );
}