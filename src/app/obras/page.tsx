"use client";
import { useGuardado, semBairros, codigo, agora, campo, botao } from "@/lib/store";

type Obra = { id: string; nome: string; bairro: string; empreiteiro: string; prazo: string; declarado: number; verificado: number; etapa?: string; fiscalizacoes?: string[] };
const vazio: Obra[] = [];
const etapas = ["Preparação", "Mobilização", "Início dos trabalhos", "Execução intermédia", "Fase final", "Recepção provisória", "Recepção definitiva"];

export default function Obras() {
  const [obras, guardar] = useGuardado("obras", vazio);
  const [bairros] = useGuardado("bairros", semBairros);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    guardar([...obras, { id: codigo("OBR"), nome: f.nome, bairro: f.bairro, empreiteiro: f.empreiteiro, prazo: f.prazo, declarado: 0, verificado: 0, etapa: etapas[0], fiscalizacoes: [] }]);
    e.currentTarget.reset();
  }
  function fiscalizar(e: React.FormEvent<HTMLFormElement>, o: Obra) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const linha = `${agora()}: ${f.etapa}, declarado ${f.declarado}%, verificado ${f.verificado}%. ${f.nota}`;
    guardar(obras.map((x) => (x.id === o.id ? { ...x, etapa: f.etapa, declarado: Number(f.declarado), verificado: Number(f.verificado), fiscalizacoes: [linha, ...(x.fiscalizacoes ?? [])] } : x)));
  }

  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">Obras públicas</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-4 md:grid-cols-5">
        <input name="nome" required placeholder="Nome da obra" className={campo} />
        <select name="bairro" required className={campo}><option value="">Bairro</option>{bairros.map((b) => <option key={b.id}>{b.nome}, {b.municipio}</option>)}</select>
        <input name="empreiteiro" required placeholder="Empreiteiro" className={campo} />
        <input name="prazo" type="date" required aria-label="Prazo" className={campo} />
        <button className={botao}>Registar obra</button>
      </form>
      {obras.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-4">
          <p><b>{o.nome}</b> <span className="text-suave">{o.bairro}, {o.empreiteiro}, prazo {o.prazo}</span></p>
          <p>{o.etapa ?? etapas[0]}: declarado {o.declarado}%, verificado {o.verificado}%</p>
          <details>
            <summary className="cursor-pointer text-azul">Fiscalizar</summary>
            <form onSubmit={(e) => fiscalizar(e, o)} className="mt-2 grid gap-2 md:grid-cols-3">
              <select name="etapa" defaultValue={o.etapa} className={campo}>{etapas.map((x) => <option key={x}>{x}</option>)}</select>
              <input name="declarado" type="number" min={0} max={100} defaultValue={o.declarado} aria-label="Declarado (%)" className={campo} />
              <input name="verificado" type="number" min={0} max={100} defaultValue={o.verificado} aria-label="Verificado (%)" className={campo} />
              <textarea name="nota" required placeholder="Relatório da visita" className={`${campo} md:col-span-3`} />
              <button className={botao}>Guardar fiscalização</button>
            </form>
            {o.fiscalizacoes?.map((x, i) => <p key={i} className="text-suave">{x}</p>)}
          </details>
        </article>
      ))}
    </div>
  );
}