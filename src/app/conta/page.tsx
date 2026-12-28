"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";

export default function Conta() {
  const [mensagem, setMensagem] = useState("");
  async function mudar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const r = await fetch("/api/eu", { method: "PATCH", body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    if (r.ok) f.reset();
    setMensagem(r.ok ? "Palavra-passe alterada." : (await r.json()).erro);
  }
  return (
    <form onSubmit={mudar} className="max-w-sm space-y-3 border border-linha bg-white p-5">
      <h1 className="text-xl font-semibold">Minha conta</h1>
      <input name="actual" type="password" required autoComplete="current-password" placeholder="Palavra-passe actual" className={campo} />
      <input name="nova" type="password" required minLength={10} autoComplete="new-password" placeholder="Nova palavra-passe (10+)" className={campo} />
      <button className={botao}>Alterar</button>
      {mensagem && <p role="status">{mensagem}</p>}
    </form>
  );
}