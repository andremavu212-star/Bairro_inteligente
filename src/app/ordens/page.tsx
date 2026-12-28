"use client";
import { useGuardado, semOcorrencias, agora, botao, campo, type Ocorrencia } from "@/lib/store";

export default function Ordens() {
  const [lista, guardar] = useGuardado("ocorrencias", semOcorrencias);
  const ordens = lista.filter((o) => ["Atribuída", "Em execução", "Em verificação"].includes(o.estado));

  function avancar(o: Ocorrencia, estado: string, nota: string) {
    guardar(lista.map((x) => (x.id === o.id ? { ...x, estado, historico: [...x.historico, `${agora()}: ${estado}. ${nota}`] } : x)));
  }

  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold">Ordens de trabalho</h1>
      {ordens.length === 0 && <p className="text-suave">Sem ordens. Atribui uma ocorrência validada.</p>}
      {ordens.map((o) => (
        <article key={o.id} className="space-y-2 border border-linha bg-white p-5">
          <p><b>{o.categoria}</b> <span className="text-suave">{o.id}, {o.bairro}, {o.estado}</span></p>
          <p>{o.descricao}</p>
          <p className="text-sm text-suave">{o.historico.at(-1)}</p>
          {o.estado === "Atribuída" && <button className={botao} onClick={() => avancar(o, "Em execução", "Tarefa aceite")}>Aceitar e iniciar</button>}
          {o.estado === "Em execução" && (
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); avancar(o, "Em verificação", `Trabalho: ${f.get("trabalho")}. Materiais: ${f.get("materiais") || "nenhum"}`); }}>
              <textarea name="trabalho" required placeholder="Trabalho realizado" className={campo} />
              <input name="materiais" placeholder="Materiais utilizados" className={campo} />
              <button className={botao}>Enviar para verificação</button>
            </form>
          )}
          {o.estado === "Em verificação" && <p className="text-aviso">A aguardar o supervisor, na página Ocorrências.</p>}
        </article>
      ))}
    </div>
  );
}