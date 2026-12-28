"use client";
import { useGuardado, semBairros, codigo, campo, botao } from "@/lib/store";

const municipios = ["Catete", "Sequele", "Calumbo", "Cabiri", "Bom Jesus", "Cabo Ledo", "Quiçama"];

export default function Territorio() {
  const [bairros, guardar] = useGuardado("bairros", semBairros);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    guardar([...bairros, { id: codigo("BAI", bairros.length), nome: String(f.get("nome")), municipio: String(f.get("municipio")), comuna: String(f.get("comuna")) }]);
    e.currentTarget.reset();
  }

  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="text-2xl font-semibold">Municípios e bairros</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-5 md:grid-cols-4">
        <select name="municipio" required className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
        <input name="comuna" required placeholder="Comuna" className={campo} />
        <input name="nome" required placeholder="Bairro ou aldeia" className={campo} />
        <button className={botao}>Registar bairro</button>
      </form>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {bairros.length === 0 && <li className="p-5 text-suave">Ainda não há bairros. Regista o primeiro acima.</li>}
        {bairros.map((b) => (
          <li key={b.id} className="px-5 py-3"><b>{b.nome}</b> <span className="text-suave">{b.comuna}, {b.municipio} ({b.id})</span></li>
        ))}
      </ul>
    </div>
  );
}