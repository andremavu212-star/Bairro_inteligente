"use client";
import { useCentral } from "@/lib/central";
import { Evidencias } from "@/components/Evidencias";
import { botao, campo } from "@/lib/store";

export default function Ordens() {
  const { lista, alterar } = useCentral();
  const ordens = lista.filter((o) => ["Atribuída", "Em execução", "Suspensa", "Em verificação"].includes(o.estado));
  const pedir = (id: string, estado: string, pergunta: string) => {
    const nota = window.prompt(pergunta)?.trim();
    if (nota) alterar({ id, estado, nota });
  };
  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold">Ordens de trabalho</h1>
      {ordens.length === 0 && <p className="text-suave">Sem ordens. Atribui uma ocorrência validada.</p>}
      {ordens.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-4">
          <p><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}, {o.municipio}</span> <span className="rounded bg-azul-claro px-2">{o.estado}</span></p>
          <p>{o.descricao}</p><Evidencias id={o.id} />
          <p className="text-suave">Responsável: {o.responsavel ?? "não indicado"}. Prazo: {o.prazo ?? "por definir"}.</p>
          {o.estado === "Atribuída" && <button className={botao} onClick={() => alterar({ id: o.id, estado: "Em execução", nota: "Tarefa aceite" })}>Aceitar e iniciar</button>}
          {o.estado === "Suspensa" && <button className={botao} onClick={() => pedir(o.id, "Em execução", "Porque é retomada?")}>Retomar</button>}
          {o.estado === "Em execução" && (
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); alterar({ id: o.id, estado: "Em verificação", nota: `Trabalho: ${f.get("trabalho")}. Materiais: ${f.get("materiais") || "nenhum"}` }); }}>
              <textarea name="trabalho" required placeholder="Trabalho realizado" className={campo} />
              <input name="materiais" placeholder="Materiais utilizados" className={campo} />
              <button className={botao}>Enviar para verificação</button>{" "}
              <button type="button" className="border border-aviso px-4 py-2 text-aviso" onClick={() => pedir(o.id, "Suspensa", "Qual é o impedimento?")}>Comunicar impedimento</button>
            </form>
          )}
          {o.estado === "Em verificação" && <p className="text-aviso">A aguardar o supervisor, na página Ocorrências.</p>}
        </article>
      ))}
    </div>
  );
}