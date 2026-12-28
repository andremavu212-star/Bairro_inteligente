"use client";
import { useGuardado, semBairros, semOcorrencias, agora, codigo, campo, botao, type Ocorrencia } from "@/lib/store";

const categorias = ["Falta de água", "Avaria de iluminação", "Acumulação de resíduos", "Saneamento", "Estrada danificada", "Drenagem", "Outro"];
const seguinte: Record<string, string[]> = {
  "Aberta": ["Em validação"],
  "Em validação": ["Validada", "Rejeitada"],
  "Validada": ["Atribuída"],
  "Atribuída": ["Em execução"],
  "Em execução": ["Em verificação"],
  "Em verificação": ["Resolvida", "Em execução"],
  "Resolvida": ["Reaberta"],
  "Reaberta": ["Atribuída"],
};

import { AnexosOcorrencia } from "@/components/AnexosOcorrencia";

export default function Ocorrencias() {
  const [lista, guardar] = useGuardado("ocorrencias", semOcorrencias);
  const [bairros] = useGuardado("bairros", semBairros);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    guardar([{ id: codigo("OCO", lista.length), categoria: String(f.get("categoria")), descricao: String(f.get("descricao")), bairro: String(f.get("bairro")), estado: "Aberta", historico: [`${agora()}: Aberta`] }, ...lista]);
    e.currentTarget.reset();
  }

  function mudar(o: Ocorrencia, estado: string) {
    const nota = window.prompt(estado === "Atribuída" ? "Equipa ou técnico responsável:" : `Justificação para "${estado}":`)?.trim();
    if (!nota) return;
    guardar(lista.map((x) => (x.id === o.id ? { ...x, estado, historico: [...x.historico, `${agora()}: ${estado}. ${nota}`] } : x)));
  }

  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="text-2xl font-semibold">Ocorrências</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-5 md:grid-cols-2">
        <select name="categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="bairro" required className={campo}>
          <option value="">Escolher bairro</option>
          {bairros.map((b) => <option key={b.id} value={`${b.nome}, ${b.municipio}`}>{b.nome}, {b.municipio}</option>)}
        </select>
        <textarea name="descricao" required placeholder="Descreve o problema" className={`${campo} md:col-span-2`} />
        <button className={`${botao} md:justify-self-start`}>Registar ocorrência</button>
      </form>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {lista.length === 0 && <li className="p-5 text-suave">Sem ocorrências registadas.</li>}
        {lista.map((o) => (
          <li key={o.id} className="space-y-2 px-5 py-4">
            <p><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}</span> <span className="ml-2 bg-azul-claro px-2 py-0.5 text-sm">{o.estado}</span></p>
            <p>{o.descricao}</p><AnexosOcorrencia ocorrencia={o} />
            <div className="flex gap-2">
              {seguinte[o.estado]?.map((s) => (
                <button key={s} onClick={() => mudar(o, s)} className="border border-azul px-3 py-1 text-sm text-azul hover:bg-azul-claro">Passar a: {s}</button>
              ))}
            </div>
            <details className="text-sm text-suave">
              <summary className="cursor-pointer">Histórico</summary>
              {o.historico.map((h, i) => <p key={i}>{h}</p>)}
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}