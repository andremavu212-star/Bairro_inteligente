"use client";
import { useGuardado, semActivos, agora, campo, botao } from "@/lib/store";

type Inspeccao = { id: string; activo: string; data: string; conservacao: string; tecnico: string; nota: string };
const vazio: Inspeccao[] = [];

export default function Inspeccoes() {
  const [activos, guardarActivos] = useGuardado("activos", semActivos);
  const [lista, guardar] = useGuardado("inspeccoes", vazio);
  const limite = new Date(Date.now() - 90 * 86400000).toISOString();
  const porInspeccionar = activos.filter((a) => a.estado !== "Retirado" && !lista.some((i) => i.activo === a.id && i.data > limite));

  function registar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (n: string) => String(f.get(n));
    const activo = t("activo"), estado = t("estado"), tecnico = t("tecnico");
    guardar([{ id: crypto.randomUUID(), activo, tecnico, conservacao: t("conservacao"), nota: t("nota"), data: new Date().toISOString() }, ...lista]);
    guardarActivos(activos.map((a) => (a.id === activo ? { ...a, estado, historico: [...a.historico, `${agora()}: inspecção por ${tecnico}, ${estado}`] } : a)));
    e.currentTarget.reset();
  }

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Inspecções</h1>
      <form onSubmit={registar} className="grid gap-3 border border-linha bg-white p-4 md:grid-cols-2">
        <select name="activo" required className={campo}>
          <option value="">Escolher activo</option>
          {activos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.id})</option>)}
        </select>
        <input name="tecnico" required placeholder="Nome do técnico" className={campo} />
        <select name="estado" aria-label="Estado operacional" className={campo}>{["Funcional", "Funcional com limitações", "Avariado", "Em manutenção", "Inactivo"].map((x) => <option key={x}>{x}</option>)}</select>
        <select name="conservacao" aria-label="Conservação" className={campo}>{["Bom", "Razoável", "Mau"].map((x) => <option key={x}>{x}</option>)}</select>
        <textarea name="nota" required placeholder="Observações" className={`${campo} md:col-span-2`} />
        <button className={`${botao} md:justify-self-start`}>Registar inspecção</button>
      </form>
      <h2 className="font-semibold">Sem inspecção nos últimos 90 dias: {porInspeccionar.length}</h2>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {porInspeccionar.map((a) => <li key={a.id} className="px-5 py-2">{a.nome} <span className="text-suave">{a.bairro}</span></li>)}
      </ul>
      <h2 className="font-semibold">Inspecções registadas</h2>
      <ul className="divide-y divide-linha border border-linha bg-white">
        {lista.map((i) => <li key={i.id} className="px-5 py-3"><b>{i.activo}</b> <span className="text-suave">{new Date(i.data).toLocaleDateString("pt-PT")}, {i.tecnico}, conservação: {i.conservacao}</span><p>{i.nota}</p></li>)}
      </ul>
    </div>
  );
}