"use client";
import { useGuardado, semBairros, semActivos, semOcorrencias, agora, botao } from "@/lib/store";

const nossa = (k: string) => /^(bairros|activos|ocorrencias|obras|riscos|avisos|prioridades|inspeccoes|auditoria)$|^fotos?-/.test(k);

export default function Dados() {
  const [bairros, gB] = useGuardado("bairros", semBairros);
  const [activos, gA] = useGuardado("activos", semActivos);
  const [ocorrencias, gO] = useGuardado("ocorrencias", semOcorrencias);

  function demonstracao() {
    if (bairros.length || activos.length || ocorrencias.length) return alert("Já existem registos. Os dados de demonstração só entram num sistema vazio.");
    const bairro = "Bairro A (demo), Catete";
    gB([{ id: "BAI-DEMO01", nome: "Bairro A (demo)", municipio: "Catete", comuna: "Comuna (demo)" }]);
    gA([["01", "Chafariz (demo)", "Água", "Funcional"], ["02", "Poste (demo)", "Energia e iluminação", "Avariado"]].map(([n, nome, categoria, estado]) => ({ id: `ACT-DEMO${n}`, nome, categoria, bairro, estado, historico: [`${agora()}: dado fictício`] })));
    gO([{ id: "OCO-DEMO01", categoria: "Avaria de iluminação", descricao: "Exemplo fictício: poste apagado.", bairro, estado: "Aberta", historico: [`${agora()}: Aberta`] }]);
  }

  function exportar() {
    const tudo = Object.fromEntries(Object.keys(localStorage).filter(nossa).map((k) => [k, localStorage.getItem(k)]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(tudo)], { type: "application/json" }));
    a.download = "bairro-inteligente-copia.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importar(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro || !confirm("Substituir os dados actuais pelos da cópia?")) return;
    try {
      const entradas = Object.entries(JSON.parse(await ficheiro.text())).filter(([k, v]) => nossa(k) && typeof v === "string");
      if (!entradas.length) throw new Error();
      Object.keys(localStorage).filter(nossa).forEach((k) => localStorage.removeItem(k));
      entradas.forEach(([k, v]) => localStorage.setItem(k, v as string));
      location.reload();
    } catch {
      alert("Não foi possível importar este ficheiro.");
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-semibold">Dados e cópia de segurança</h1>
      <div className="flex flex-wrap gap-3">
        <button className={botao} onClick={demonstracao}>Carregar demonstração</button>
        <button className={botao} onClick={exportar}>Exportar cópia</button>
      </div>
      <label className="block">Importar cópia<input type="file" accept=".json" onChange={importar} className="block" /></label>
    </div>
  );
}