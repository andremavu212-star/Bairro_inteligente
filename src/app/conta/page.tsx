"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";

export default function Conta() {
  const [mensagem, setMensagem] = useState("");
  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const r = await fetch("/api/conta", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    setMensagem(r.ok ? "Palavra-passe alterada." : (await r.json()).erro);
    if (r.ok) f.reset();
  }
  return (
    <form onSubmit={guardar} className="max-w-md space-y-3 rounded-xl border border-linha bg-white p-6">
      <h1 className="text-2xl font-semibold">A minha conta</h1>
      <input name="actual" type="password" required autoComplete="current-password" placeholder="Palavra-passe actual" className={campo} />
      <input name="nova" type="password" required minLength={10} autoComplete="new-password" placeholder="Nova palavra-passe (10 ou mais)" className={campo} />
      <button className={botao}>Alterar palavra-passe</button>
      {mensagem && <p role="status">{mensagem}</p>}
    </form>
  );
}