import { Topo } from "@/components/portal/Topo";

const perguntas = [
  ["Como comunico um problema?", "Abre Comunicar problema, escreve os teus contactos, descreve o que se passa e marca o local no mapa."],
  ["Onde encontro a referência?", "Aparece no ecrã depois do envio. Copia e guarda. Nesta demonstração o e-mail não é enviado."],
  ["Como sei o que aconteceu ao meu pedido?", "Abre Acompanhar pedido e escreve a referência."],
  ["Os meus contactos ficam públicos?", "Não. Não aparecem no portal. São usados pela Administração para tratar o pedido."],
  ["O problema não ficou resolvido. E agora?", "Quando o pedido estiver como Resolvida, consulta a referência e responde Não na avaliação."],
];

export default function Ajuda() {
  return (
    <div className="space-y-5">
      <Topo titulo="Ajuda" texto="Respostas às perguntas mais comuns." />
      <div className="divide-y divide-linha rounded-xl border border-linha bg-white">
        {perguntas.map(([p, r]) => (
          <details key={p} className="p-5">
            <summary className="cursor-pointer text-base font-semibold">{p}</summary>
            <p className="mt-2 text-suave">{r}</p>
          </details>
        ))}
      </div>
    </div>
  );
}