"use client";
import { useGuardado, semOcorrencias, semActivos } from "@/lib/store";

type Prioridade = { id: string; nivel: string; prazo: string };
type Obra = { id: string; nome: string; prazo: string; verificado: number };
const semPrioridades: Prioridade[] = [];
const semObras: Obra[] = [];
const dias: Record<string, number> = { "Crítica": 1, "Alta": 3, "Média": 7, "Baixa": 15 };

export default function Alertas() {
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  const [activos] = useGuardado("activos", semActivos);
  const [obras] = useGuardado("obras", semObras);
  const [prioridades, guardar] = useGuardado("prioridades", semPrioridades);
  const hoje = new Date().toISOString().slice(0, 10);
  const abertas = ocorrencias.filter((o) => !["Resolvida", "Rejeitada"].includes(o.estado));

  function definir(id: string, nivel: string) {
    const prazo = new Date(Date.now() + dias[nivel] * 86400000).toISOString().slice(0, 10);
    guardar([...prioridades.filter((p) => p.id !== id), { id, nivel, prazo }]);
  }

  const alertas = [
    ...abertas.filter((o) => prioridades.some((p) => p.id === o.id && p.prazo < hoje)).map((o) => `Ocorrência atrasada: ${o.id}, ${o.categoria}`),
    ...activos.filter((a) => a.estado === "Avariado").map((a) => `Activo avariado: ${a.nome}, ${a.bairro}`),
    ...obras.filter((o) => o.prazo < hoje && o.verificado < 100).map((o) => `Obra atrasada: ${o.nome}`),
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-semibold">Alertas e prazos</h1>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {alertas.length === 0 && <li className="p-4 text-suave">Sem alertas.</li>}
        {alertas.map((a, i) => <li key={i} className="p-4 text-critico">{a}</li>)}
      </ul>
      <h2 className="font-semibold">Prioridade das ocorrências por fechar</h2>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {abertas.length === 0 && <li className="p-4 text-suave">Nada por fechar.</li>}
        {abertas.map((o) => {
          const p = prioridades.find((x) => x.id === o.id);
          return (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
              <span><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}{p && `, prazo ${p.prazo}`}</span></span>
              <select aria-label="Prioridade" value={p?.nivel ?? ""} onChange={(e) => definir(o.id, e.target.value)} className="border border-linha px-2 py-1">
                <option value="" disabled>Definir prioridade</option>
                {Object.keys(dias).map((n) => <option key={n}>{n}</option>)}
              </select>
            </li>
          );
        })}
      </ul>
    </div>
  );
}