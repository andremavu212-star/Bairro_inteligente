"use client";
import Link from "next/link";
import { useCentral, hoje } from "@/lib/central";
import { fechados } from "@/lib/fluxo";
import { useGuardado, semActivos } from "@/lib/store";

type Obra = { id: string; nome: string; prazo: string; verificado: number };
const semObras: Obra[] = [];

export default function Alertas() {
  const { lista } = useCentral();
  const [activos] = useGuardado("activos", semActivos);
  const [obras] = useGuardado("obras", semObras);
  const abertas = lista.filter((o) => !fechados.includes(o.estado));
  const grupos: [string, string, string[]][] = [
    ["Ocorrências fora do prazo", "/ocorrencias", abertas.filter((o) => o.prazo && o.prazo < hoje()).map((o) => `${o.categoria}, ${o.bairro} (prazo ${o.prazo})`)],
    ["Ocorrências sem prioridade", "/ocorrencias", abertas.filter((o) => !o.prioridade).map((o) => `${o.categoria}, ${o.bairro} (${o.id})`)],
    ["Activos avariados", "/infraestruturas", activos.filter((a) => a.estado === "Avariado").map((a) => `${a.nome}, ${a.bairro}`)],
    ["Obras atrasadas", "/obras", obras.filter((o) => o.prazo < hoje() && o.verificado < 100).map((o) => o.nome)],
  ];
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Alertas e prazos</h1>
      {grupos.map(([titulo, href, itens]) => (
        <section key={titulo} className="border border-linha bg-white p-4">
          <h2 className="flex justify-between font-semibold"><Link href={href} className="text-azul">{titulo}</Link><span>{itens.length}</span></h2>
          {itens.map((t, i) => <p key={i} className="border-t border-linha py-2">{t}</p>)}
        </section>
      ))}
    </div>
  );
}