"use client";
import { Topo } from "@/components/portal/Topo";
import { useGuardado } from "@/lib/store";

type Obra = { id: string; nome: string; bairro: string; prazo: string; verificado: number; etapa?: string };
const vazio: Obra[] = [];

export default function ObrasPublicas() {
  const [obras] = useGuardado("obras", vazio);
  const hoje = new Date().toISOString().slice(0, 10);
  return (
    <div className="space-y-5">
      <Topo titulo="Obras no teu bairro" texto="Acompanha os prazos e o progresso verificado pela fiscalização." />
      {obras.length === 0 && <p className="rounded-xl border border-linha bg-white p-8 text-center text-suave">Ainda não há obras publicadas.</p>}
      {obras.map((o) => {
        const atrasada = o.prazo < hoje && o.verificado < 100;
        return (
          <article key={o.id} className="grid items-center gap-4 rounded-xl border border-linha bg-white p-6 md:grid-cols-[1fr_18rem]">
            <div>
              <h2 className="text-lg font-bold">{o.nome}</h2>
              <p className="text-suave">{o.bairro}{o.etapa && `. ${o.etapa}`}</p>
              <p className={atrasada ? "font-semibold text-critico" : ""}>Prazo: {o.prazo.split("-").reverse().join("/")}{atrasada && " (ultrapassado)"}</p>
            </div>
            <div>
              <p className="flex justify-between"><span>Execução verificada</span><b className="text-xl">{o.verificado}%</b></p>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-azul-claro"><div className={`h-full ${atrasada ? "bg-aviso" : "bg-azul"}`} style={{ width: `${o.verificado}%` }} /></div>
            </div>
          </article>
        );
      })}
    </div>
  );
}