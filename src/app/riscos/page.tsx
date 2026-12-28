"use client";
import { useGuardado, semBairros, codigo, campo, botao } from "@/lib/store";

type Risco = { id: string; tipo: string; nivel: string; bairro: string; medida: string };
const vazio: Risco[] = [];

export default function Riscos() {
  const [riscos, guardar] = useGuardado("riscos", vazio);
  const [bairros] = useGuardado("bairros", semBairros);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (n: string) => String(f.get(n));
    guardar([...riscos, { id: codigo("RIS", riscos.length), tipo: t("tipo"), nivel: t("nivel"), bairro: t("bairro"), medida: t("medida") }]);
    e.currentTarget.reset();
  }

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-semibold">Riscos territoriais</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-4 md:grid-cols-5">
        <select name="tipo" className={campo}>{["Inundação", "Erosão", "Deslizamento", "Degradação de estrada", "Acumulação de água"].map((x) => <option key={x}>{x}</option>)}</select>
        <select name="nivel" aria-label="Nível" className={campo}>{["Baixo", "Médio", "Alto", "Crítico"].map((x) => <option key={x}>{x}</option>)}</select>
        <select name="bairro" required className={campo}>
          <option value="">Bairro</option>
          {bairros.map((b) => <option key={b.id}>{b.nome}, {b.municipio}</option>)}
        </select>
        <input name="medida" required placeholder="Medida preventiva" className={campo} />
        <button className={botao}>Registar risco</button>
      </form>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {riscos.length === 0 && <li className="p-4 text-suave">Sem zonas de risco registadas.</li>}
        {riscos.map((r) => (
          <li key={r.id} className="p-4"><b>{r.tipo}</b> <span className={r.nivel === "Crítico" || r.nivel === "Alto" ? "text-critico" : "text-aviso"}>{r.nivel}</span> <span className="text-suave">{r.id}, {r.bairro}</span><p>{r.medida}</p></li>
        ))}
      </ul>
    </div>
  );
}