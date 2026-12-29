"use client";
import { useState } from "react";
import Link from "next/link";

// Curvas de nível geradas por cálculo, para o fundo
function curva(i: number) {
  const pontos = Array.from({ length: 90 }, (_, k) => {
    const a = (k / 90) * Math.PI * 2;
    const r = (50 + i * 46) * (1 + 0.13 * Math.sin(3 * a + i * 0.3) + 0.07 * Math.sin(5 * a - i * 0.45));
    return `${(330 + r * Math.cos(a) * 1.25).toFixed(1)} ${(620 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pontos.join("L")}Z`;
}

export default function Entrar() {
  const [erro, setErro] = useState("");
  const [aEntrar, setAEntrar] = useState(false);
  const [ver, setVer] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const corpo = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setErro("");
    setAEntrar(true);
    try {
      const r = await fetch("/api/sessao", { method: "POST", body: corpo });
      if (r.ok) return void (location.href = "/");
      if (r.status === 401) setErro("E-mail ou palavra-passe incorrectos.");
      else if (r.status === 429) setErro("Demasiadas tentativas. Espera 15 minutos.");
      else setErro("O servidor não respondeu. Tenta novamente.");
    } catch {
      setErro("Sem ligação. Verifica a Internet.");
    }
    setAEntrar(false);
  }

  const entrada = "w-full rounded-lg border border-linha bg-fundo px-3.5 py-2.5 text-base font-normal focus:bg-white";

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden text-white"
      style={{ background: "radial-gradient(120% 100% at 75% 20%, #17457c 0%, #0b2545 48%, #061529 100%)" }}>
      <svg aria-hidden="true" viewBox="0 0 1200 800" preserveAspectRatio="xMinYMax slice" className="absolute inset-0 h-full w-full" fill="none">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={curva(i)} stroke={i % 5 === 3 ? "#e3a72f" : "#9cc4f0"} strokeOpacity={i % 5 === 3 ? 0.35 : 0.13} />
        ))}
      </svg>

      <header className="relative flex items-center gap-3 px-6 py-5 lg:px-12">
        <svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34">
          <path fill="#fff" d="M2 2h13v13H2zM19 2h13v13H19zM2 19h13v13H2z" />
          <circle cx="25.500" cy="25.500" r="6.500" fill="#e3a72f" />
        </svg>
        <p className="text-lg font-bold">Bairro Inteligente</p>
      </header>

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-6 lg:gap-10 px-6 py-4 lg:grid-cols-[1fr_25rem] lg:px-12">
        <section>
          <h1 className="max-w-lg text-3xl lg:text-5xl font-bold leading-[1.1] tracking-tight">Gestão do território do Icolo e Bengo</h1>
          <p className="mt-3 max-w-md text-base lg:mt-5 lg:text-lg text-white/75">Infraestruturas, ocorrências e obras num só lugar, do pedido do cidadão à resolução.</p>
        </section>

        <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-7 text-texto shadow-2xl shadow-black/40">
          <form onSubmit={entrar} className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold">Iniciar sessão</h2>
              <p className="text-suave">Acesso para a Administração e equipas técnicas.</p>
            </div>
            <label className="block space-y-1 font-semibold">E-mail
              <input name="email" type="email" required autoComplete="username" placeholder="nome@exemplo.ao" className={entrada} />
            </label>
            <div className="space-y-1">
              <label htmlFor="senha" className="font-semibold">Palavra-passe</label>
              <div className="relative">
                <input id="senha" name="senha" type={ver ? "text" : "password"} required autoComplete="current-password" className={`${entrada} pr-20`} />
                <button type="button" onClick={() => setVer(!ver)} className="absolute inset-y-0 right-0 px-3.5 font-semibold text-azul">{ver ? "Ocultar" : "Mostrar"}</button>
              </div>
            </div>
            {erro && <p role="alert" className="rounded-lg bg-critico/10 px-3 py-2 text-critico">{erro}</p>}
            <button disabled={aEntrar} className="w-full rounded-lg bg-azul py-3 text-base font-semibold text-white hover:bg-azul-escuro disabled:opacity-60">
              {aEntrar ? "A entrar..." : "Entrar"}
            </button>
            {/* ANCORA:login-formulario */}
          </form>
          <p className="mt-5 border-t border-linha pt-4 text-center">És cidadão? <Link href="/participar" className="font-semibold text-azul hover:underline">Comunicar um problema</Link></p>
        </div>
      </div>

      <footer className="relative px-6 py-4 text-white/60 lg:px-12">WEBTEC SOLUTION. A tecnologia criando soluções.</footer>
    </main>
  );
}