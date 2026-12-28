"use client";
import { useGuardado, semActivos, semOcorrencias, botao } from "@/lib/store";

function descarregar(nome: string, linhas: string[][]) {
  const celula = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replaceAll('"', '""')}"`;
  const csv = "\uFEFF" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = nome;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Relatorios() {
  const [activos] = useGuardado("activos", semActivos);
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Relatórios</h1>
      <p className="text-suave">Ficheiros CSV que abrem no Excel.</p>
      <div className="flex flex-wrap gap-3">
        <button className={botao} onClick={() => descarregar("infraestruturas.csv", [["Código", "Nome", "Categoria", "Bairro", "Estado"], ...activos.map((a) => [a.id, a.nome, a.categoria, a.bairro, a.estado])])}>Exportar infraestruturas</button>
        <button className={botao} onClick={() => descarregar("ocorrencias.csv", [["Código", "Categoria", "Descrição", "Bairro", "Estado"], ...ocorrencias.map((o) => [o.id, o.categoria, o.descricao, o.bairro, o.estado])])}>Exportar ocorrências</button>
      </div>
    </div>
  );
}