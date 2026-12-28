"use client";
import { useGuardado, semActivos, semOcorrencias } from "@/lib/store";

function contar(valores: string[]) {
  const total: Record<string, number> = {};
  valores.forEach((v) => (total[v] = (total[v] ?? 0) + 1));
  return Object.entries(total).sort((a, b) => b[1] - a[1]);
}

function Barras({ titulo, dados }: { titulo: string; dados: [string, number][] }) {
  return (
    <section className="border border-linha bg-white p-4">
      <h2 className="mb-3 font-semibold">{titulo}</h2>
      {dados.length === 0 && <p className="text-suave">Sem registos.</p>}
      {dados.map(([nome, n]) => (
        <div key={nome} className="mb-2">
          <p className="flex justify-between"><span>{nome}</span><b>{n}</b></p>
          <div className="h-2 bg-azul-claro"><div className="h-full bg-azul" style={{ width: `${(n / dados[0][1]) * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

export default function Analise() {
  const [activos] = useGuardado("activos", semActivos);
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  const abertas = ocorrencias.filter((o) => !["Resolvida", "Rejeitada"].includes(o.estado));
  const repetidas = contar(abertas.map((o) => `${o.categoria}, ${o.bairro}`)).filter(([, n]) => n > 1);
  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-semibold">Análise</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Barras titulo="Ocorrências por categoria" dados={contar(ocorrencias.map((o) => o.categoria))} />
        <Barras titulo="Ocorrências por estado" dados={contar(ocorrencias.map((o) => o.estado))} />
        <Barras titulo="Activos por estado" dados={contar(activos.map((a) => a.estado))} />
        <Barras titulo="Possíveis repetidas (por confirmar)" dados={repetidas} />
      </div>
    </div>
  );
}