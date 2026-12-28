"use client";
import { useCallback, useEffect, useState } from "react";
import { campo, botao } from "@/lib/store";
import { municipios } from "@/lib/fluxo";

type U = { id: number; email: string; municipio: string | null; activo: boolean; perfil: string };
const perfis = ["Técnico", "Supervisor", "Fiscal", "Administrador"];

export default function Utilizadores() {
  const [lista, setLista] = useState<U[]>([]);
  const [mensagem, setMensagem] = useState("");
  const carregar = useCallback(() => {
    fetch("/api/utilizadores").then(async (r) => {
      const d = await r.json();
      if (r.ok) setLista(d);
      else setMensagem(d.erro);
    });
  }, []);
  useEffect(() => carregar(), [carregar]);

  async function enviar(metodo: string, corpo: object) {
    const r = await fetch("/api/utilizadores", { method: metodo, body: JSON.stringify(corpo) });
    setMensagem(r.ok ? "Guardado." : (await r.json()).erro);
    carregar();
    return r.ok;
  }

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Utilizadores</h1>
      <form className="grid gap-3 border border-linha bg-white p-4 md:grid-cols-4"
        onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await enviar("POST", Object.fromEntries(new FormData(f)))) f.reset(); }}>
        <input name="email" type="email" required placeholder="E-mail" className={campo} />
        <input name="senha" type="password" required minLength={10} autoComplete="new-password" placeholder="Palavra-passe (10+)" className={campo} />
        <select name="municipio" aria-label="Âmbito" className={campo}>
          <option value="">Toda a província</option>
          {municipios.map((m) => <option key={m}>{m}</option>)}
        </select>
        <select name="perfil" aria-label="Perfil" className={campo}>{perfis.map((p) => <option key={p}>{p}</option>)}</select>
        <button className={botao}>Criar utilizador</button>
      </form>
      {mensagem && <p role="status">{mensagem}</p>}
      <ul className="divide-y divide-linha border border-linha bg-white">
        {lista.map((u) => (
          <li key={u.id} className="flex justify-between px-5 py-3">
            <span><b>{u.email}</b> <span className="text-suave">{u.municipio ?? "Toda a província"}{!u.activo && ", desactivado"}</span></span>
            <select aria-label="Perfil" value={u.perfil} onChange={(e) => enviar("PATCH", { id: u.id, activo: u.activo, perfil: e.target.value })}>{perfis.map((p) => <option key={p}>{p}</option>)}</select>
            <button className="text-azul" onClick={() => enviar("PATCH", { id: u.id, activo: !u.activo })}>{u.activo ? "Desactivar" : "Reactivar"}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}