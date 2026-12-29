"use client";
import { useEffect, useState } from "react";

type Linha = Record<string, string | number | boolean | null>;

export function Consulta({ url, colunas }: { url: string; colunas: [string, string][] }) {
  const [r, setR] = useState<{ url: string; linhas?: Linha[]; erro?: string }>();
  useEffect(() => {
    let activo = true;
    fetch(url, { cache: "no-store" }).then(async (x) => {
      if (x.status === 401) location.href = "/entrar";
      else if (activo) setR(x.ok ? { url, linhas: await x.json() } : { url, erro: "Não foi possível carregar." });
    }).catch(() => activo && setR({ url, erro: "Sem ligação ao servidor." }));
    return () => { activo = false; };
  }, [url]);

  if (r?.url !== url) return <p role="status">A carregar...</p>;
  if (!r.linhas) return <p role="alert" className="text-critico">{r.erro}</p>;
  if (r.linhas.length === 0) return <p className="rounded-xl border border-linha bg-white p-6 text-suave">Sem registos.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-linha bg-white">
      <table className="w-full text-left">
        <thead className="border-b border-linha text-suave"><tr>{colunas.map(([k, n]) => <th key={k} className="px-4 py-3">{n}</th>)}</tr></thead>
        <tbody className="divide-y divide-linha">
          {r.linhas.map((l, i) => (
            <tr key={i}>{colunas.map(([k]) => <td key={k} className="px-4 py-3">{k === "resolvido" ? (l[k] === false ? "Contestado" : "") : l[k]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}