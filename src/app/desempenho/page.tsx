"use client";
import { useDesempenho, type Linha } from "@/lib/desempenho";

const media = (v: (number | null)[]) => {
  const n = v.filter((x): x is number => x != null);
  return n.length ? n.reduce((s, x) => s + x, 0) / n.length : null;
};
const tempo = (h: number | null) => h == null ? "Sem dados" : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} dias`;
const nota = (n: number | null) => n == null ? "Sem dados" : `${n.toFixed(1)} de 5`;

function Tabela({ titulo, chave, linhas }: { titulo: string; chave: "municipio" | "categoria"; linhas: Linha[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-linha bg-white">
      <table className="w-full text-left">
        <thead><tr>{[titulo, "Pedidos", "Resolvidos", "Tempo médio", "Avaliação"].map((c) => <th key={c} className="px-4 py-3">{c}</th>)}</tr></thead>
        <tbody className="divide-y divide-linha">
          {[...new Set(linhas.map((l) => l[chave]))].map((g) => {
            const l = linhas.filter((x) => x[chave] === g);
            return (
              <tr key={g}>
                <td className="px-4 py-3 font-semibold">{g}</td>
                <td className="px-4 py-3">{l.length}</td>
                <td className="px-4 py-3">{l.filter((x) => x.estado === "Resolvida").length}</td>
                <td className="px-4 py-3">{tempo(media(l.map((x) => x.horas)))}</td>
                <td className="px-4 py-3">{nota(media(l.map((x) => x.estrelas)))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Desempenho() {
  const { linhas, nota: aviso } = useDesempenho();

  function exportar() {
    const celula = (v: unknown) => {
      const s = String(v ?? "");
      return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`;
    };
    const dados = [["Referência", "Categoria", "Município", "Bairro", "Estado", "Horas até resolver", "Nota"],
      ...linhas.map((l) => [l.id, l.categoria, l.municipio, l.bairro, l.estado, l.horas?.toFixed(1).replace(".", ","), l.estrelas])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + dados.map((d) => d.map(celula).join(";")).join("\r\n")], { type: "text/csv" }));
    a.download = "desempenho.csv";
    a.click();
  }

  const resumo = [
    ["Pedidos", linhas.length],
    ["Resolvidos", linhas.filter((l) => l.estado === "Resolvida").length],
    ["Tempo médio de resolução", tempo(media(linhas.map((l) => l.horas)))],
    ["Avaliação média", nota(media(linhas.map((l) => l.estrelas)))],
    ["Contestados pelo cidadão", linhas.filter((l) => l.resolvido === false).length],
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Desempenho</h1>
      {aviso && <p role="status">{aviso}</p>}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-linha bg-linha lg:grid-cols-5">
        {resumo.map(([n, v]) => <div key={n} className="bg-white p-4"><dt className="text-suave">{n}</dt><dd className="text-2xl font-bold text-azul-escuro">{v}</dd></div>)}
      </dl>
      <Tabela titulo="Município" chave="municipio" linhas={linhas} />
      <Tabela titulo="Categoria" chave="categoria" linhas={linhas} />
      <button onClick={exportar} className="bg-azul px-5 py-2.5 text-white">Exportar para Excel (CSV)</button>
    </div>
  );
}