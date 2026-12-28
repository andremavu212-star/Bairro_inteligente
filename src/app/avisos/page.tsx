"use client";
import { useGuardado, agora, campo, botao } from "@/lib/store";

type Aviso = { id: string; titulo: string; texto: string; data: string };
const vazio: Aviso[] = [];

export default function Avisos() {
  const [avisos, guardar] = useGuardado("avisos", vazio);
  function publicar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    guardar([{ id: crypto.randomUUID(), titulo: String(f.get("titulo")), texto: String(f.get("texto")), data: agora() }, ...avisos]);
    e.currentTarget.reset();
  }
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Avisos à comunidade</h1>
      <form onSubmit={publicar} className="space-y-3 border border-linha bg-white p-4">
        <input name="titulo" required placeholder="Título" className={campo} />
        <textarea name="texto" required placeholder="Mensagem" className={campo} />
        <button className={botao}>Publicar aviso</button>
      </form>
      {avisos.map((a) => (
        <p key={a.id} className="flex justify-between border-b border-linha py-2">{a.titulo}
          <button className="text-critico" onClick={() => guardar(avisos.filter((x) => x.id !== a.id))}>Retirar</button></p>
      ))}
    </div>
  );
}