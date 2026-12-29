import { Consulta } from "@/components/Consulta";

export default function Actividade() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Actividade recente</h1>
      <Consulta url="/api/gestao?vista=actividade" colunas={[["data", "Data"], ["ocorrencia", "Referência"], ["estado", "Estado"], ["nota", "Nota"], ["municipio", "Município"]]} />
    </div>
  );
}