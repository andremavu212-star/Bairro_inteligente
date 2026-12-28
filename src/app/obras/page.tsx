"use client";
import { useGuardado, semBairros, codigo, campo, botao } from "@/lib/store";

type Obra = { id: string; nome: string; bairro: string; empreiteiro: string; prazo: string; declarado: number; verificado: number };
const vazio: Obra[] = [];

export default function Obras() {
  const [obras, guardar] = useGuardado("obras", vazio);
  const [bairros] = useGuardado("bairros", semBairros);
  const hoje = new Date().toISOString().slice(0, 10);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (n: string) => String(f.get(n));
    guardar([...obras, { id: codigo("OBR", obras.length), nome: t("nome"), bairro: t("bairro"), empreiteiro: t("empreiteiro"), prazo: t("prazo"), declarado: 0, verificado: 0 }]);
    e.currentTarget.reset();
  }
  const mudar = (id: string, chave: "declarado" | "verificado", v: number) =>
    guardar(obras.map((o) => (o.id === id ? { ...o, [chave]: Math.min(100, Math.max(0, v)) } : o)));

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-semibold">Obras públicas</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-4 md:grid-cols-5">
        <input name="nome" required placeholder="Nome da obra" className={campo} />
        <select name="bairro" required className={campo}>
          <option value="">Bairro</option>
          {bairros.map((b) => <option key={b.id}>{b.nome}, {b.municipio}</option>)}
        </select>
        <input name="empreiteiro" required placeholder="Empreiteiro" className={campo} />
        <input name="prazo" type="date" required aria-label="Prazo" className={campo} />
        <button className={botao}>Registar obra</button>
      </form>
      {obras.length === 0 && <p className="text-suave">Sem obras registadas.</p>}
      {obras.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-4">
          <p><b>{o.nome}</b> <span className="text-suave">{o.id}, {o.bairro}, {o.empreiteiro}, prazo {o.prazo}</span>
            {o.prazo < hoje && o.verificado < 100 && <span className="ml-2 text-critico">Atrasada</span>}</p>
          <div className="flex flex-wrap gap-6">
            {(["declarado", "verificado"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                Progresso {k} (%)
                <input type="number" min={0} max={100} value={o[k]} onChange={(e) => mudar(o.id, k, Number(e.target.value))} className="w-20 border border-linha px-2 py-1" />
                <progress value={o[k]} max={100} />
              </label>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}