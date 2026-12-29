"use client";
import { useCallback, useEffect, useState } from "react";
import { campo, botao } from "@/lib/store";
import { municipios } from "@/lib/fluxo";
import { nomes, papel } from "@/lib/papel"; import { RedefinirSenha } from "@/components/RedefinirSenha";

type U = { id: number; email: string; municipio: string | null; activo: boolean; perfil: string };

export default function Utilizadores() {
  const [lista, setLista] = useState<U[]>([]);
  const [tipo, setTipo] = useState("municipal");
  const [mensagem, setMensagem] = useState("");
  const carregar = useCallback(() => {
    fetch("/api/utilizadores", { cache: "no-store" }).then(async (r) => { const d = await r.json(); if (r.ok) setLista(d); else setMensagem(d.erro); });
  }, []);
  useEffect(() => carregar(), [carregar]);

  async function enviar(method: string, corpo: object) {
    const r = await fetch("/api/utilizadores", { method, body: JSON.stringify(corpo) });
    setMensagem(r.ok ? "Guardado." : (await r.json()).erro);
    carregar();
    return r.ok;
  }

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Utilizadores</h1>
      <form className="grid gap-3 rounded-xl border border-linha bg-white p-5 md:grid-cols-2"
        onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await enviar("POST", Object.fromEntries(new FormData(f)))) f.reset(); }}>
        <input name="email" type="email" required placeholder="E-mail" className={campo} />
        <input name="senha" type="password" required minLength={10} autoComplete="new-password" placeholder="Palavra-passe (10 ou mais)" className={campo} />
        <select name="tipo" aria-label="Perfil" value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo}>
          {Object.entries(nomes).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
        </select>
        {tipo === "municipal" && <select name="municipio" aria-label="Município" className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>}
        <button className={`${botao} md:justify-self-start`}>Criar conta</button>
      </form>
      {mensagem && <p role="status">{mensagem}</p>}
      <ul className="divide-y divide-linha rounded-xl border border-linha bg-white">
        {lista.map((u) => (
          <li key={u.id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
            <span><b>{u.email}</b> <span className="text-suave">{nomes[papel(u)]}{u.municipio && `, ${u.municipio}`}{!u.activo && ", desactivada"}</span></span>
            <RedefinirSenha id={u.id} /><button className="text-azul" onClick={() => enviar("PATCH", { id: u.id, activo: !u.activo })}>{u.activo ? "Desactivar" : "Reactivar"}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}