import { Consulta } from "@/components/Consulta";

export default function Alertas() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Alertas</h1>
      <h2 className="text-lg font-bold">Parados há 3 dias ou mais, ou contestados</h2>
      <Consulta url="/api/gestao?vista=alertas" colunas={[["id", "Referência"], ["categoria", "Categoria"], ["bairro", "Bairro"], ["municipio", "Município"], ["estado", "Estado"], ["dias", "Dias parado"], ["resolvido", "Cidadão"]]} />
      <h2 className="text-lg font-bold">Problemas repetidos a confirmar</h2>
      <Consulta url="/api/gestao?vista=repetidos" colunas={[["categoria", "Categoria"], ["bairro", "Bairro"], ["municipio", "Município"], ["total", "Pedidos"], ["referencias", "Referências"]]} />
    </div>
  );
}