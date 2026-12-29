"use client";
import { useState } from "react";

export function RedefinirSenha({ id }: { id: number }) {
  const [mensagem, setMensagem] = useState("");
  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const r = await fetch("/api/utilizadores/senha", { method: "POST", body: JSON.stringify({ id, senha: new FormData(f).get("senha") }) });
    setMensagem(r.ok ? "Alterada." : (await r.json()).erro);
    if (r.ok) f.reset();
  }
  return (
    <details>
      <summary className="cursor-pointer text-azul">Redefinir palavra-passe</summary>
      <form onSubmit={guardar} className="mt-2 flex gap-2">
        <input name="senha" type="password" required minLength={10} autoComplete="new-password" aria-label="Nova palavra-passe" className="border border-linha px-2 py-1" />
        <button className="text-azul">Guardar</button>
        <span role="status">{mensagem}</span>
      </form>
    </details>
  );
}