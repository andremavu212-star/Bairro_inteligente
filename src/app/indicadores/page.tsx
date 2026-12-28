"use client";
import { useGuardado, semBairros, semActivos, type Activo } from "@/lib/store";

const dimensoes = ["Água", "Energia e iluminação", "Saneamento", "Mobilidade", "Educação", "Saúde"];

function resumo(lista: Activo[]) {
  if (lista.length === 0) return "Sem registos";
  const avaliados = lista.filter((a) => a.estado !== "Por avaliar");
  if (avaliados.length === 0) return "Não avaliado";
  const ok = avaliados.filter((a) => a.estado === "Funcional").length;
  return `${ok} de ${avaliados.length} funcionais (${avaliados.length} de ${lista.length} avaliados)`;
}

export default function Indicadores() {
  const [bairros] = useGuardado("bairros", semBairros);
  const [activos] = useGuardado("activos", semActivos);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Indicadores por bairro</h1>
      <p className="text-suave">A falta de registos não significa que o serviço não existe.</p>
      <div className="overflow-x-auto border border-linha bg-white">
        <table className="w-full text-left">
          <thead className="border-b border-linha text-suave">
            <tr><th className="p-3">Bairro</th>{dimensoes.map((d) => <th key={d} className="p-3 font-medium">{d}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-linha">
            {bairros.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-semibold">{b.nome}, {b.municipio}</td>
                {dimensoes.map((d) => <td key={d} className="p-3">{resumo(activos.filter((a) => a.categoria === d && a.bairro === `${b.nome}, ${b.municipio}`))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}