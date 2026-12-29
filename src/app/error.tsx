"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-3 py-16 text-center">
      <h1 className="text-2xl font-bold">Não foi possível abrir esta página</h1>
      <p className="text-suave">Verifica a ligação à Internet e tenta novamente.</p>
      <button onClick={reset} className="rounded-lg bg-azul px-5 py-2.5 font-semibold text-white">Tentar novamente</button>
    </div>
  );
}