"use client";
import { useGuardado, semBairros, semActivos, agora, codigo, campo, botao, type Activo } from "@/lib/store";

const categorias = ["Água", "Energia e iluminação", "Educação", "Saúde", "Mobilidade", "Saneamento", "Equipamentos comunitários"];
const estados = ["Por avaliar", "Funcional", "Funcional com limitações", "Avariado", "Em manutenção", "Inactivo", "Retirado"];

export default function Infraestruturas() {
  const [activos, guardar] = useGuardado("activos", semActivos);
  const [bairros] = useGuardado("bairros", semBairros);

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    guardar([...activos, { id: codigo("ACT", activos.length), nome: String(f.get("nome")), categoria: String(f.get("categoria")), bairro: String(f.get("bairro")), estado: "Por avaliar", historico: [`${agora()}: registado`] }]);
    e.currentTarget.reset();
  }
  const mudar = (a: Activo, estado: string) =>
    guardar(activos.map((x) => (x.id === a.id ? { ...x, estado, historico: [...x.historico, `${agora()}: ${estado}`] } : x)));

  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="text-2xl font-semibold">Infraestruturas</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-5 md:grid-cols-4">
        <input name="nome" required placeholder="Nome do activo" className={campo} />
        <select name="categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="bairro" required className={campo}>
          <option value="">Escolher bairro</option>
          {bairros.map((b) => <option key={b.id} value={`${b.nome}, ${b.municipio}`}>{b.nome}, {b.municipio}</option>)}
        </select>
        <button className={botao}>Registar activo</button>
      </form>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {activos.length === 0 && <li className="p-5 text-suave">Sem activos. Regista um bairro e depois o activo.</li>}
        {activos.map((a) => (
          <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3">
            <details>
              <summary className="cursor-pointer"><b>{a.nome}</b> <span className="text-suave">{a.id}, {a.categoria}, {a.bairro}</span></summary>
              <a className="block text-azul underline" href={`/infraestruturas/${a.id}`}>Abrir ficha e QR Code</a>
              {a.historico.map((h, i) => <p key={i} className="text-sm text-suave">{h}</p>)}
            </details>
            <select aria-label="Estado" value={a.estado} onChange={(e) => mudar(a, e.target.value)} className="border border-linha px-2 py-1">
              {estados.map((s) => <option key={s}>{s}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}