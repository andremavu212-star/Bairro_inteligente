"use client";
import { useState } from "react";
import { Topo } from "@/components/portal/Topo";
import MapaLocal from "@/components/portal/MapaLocal";
import { categorias, municipios } from "@/lib/fluxo";

async function reduzir(f: File) {
  const img = await createImageBitmap(f);
  const k = Math.min(1, 800 / Math.max(img.width, img.height));
  const t = document.createElement("canvas");
  t.width = img.width * k;
  t.height = img.height * k;
  t.getContext("2d")!.drawImage(img, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", 0.65);
}

const campo = "w-full border border-linha px-3 py-2.5 font-normal";
const bloco = "space-y-3 rounded-xl border border-linha bg-white p-6";

export default function Comunicar() {
  const [local, setLocal] = useState<{ lat: number; lng: number }>();
  const [feito, setFeito] = useState<{ id: string; email: string }>();
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setOcupado(true);
    setErro("");
    try {
      const file = f.get("foto") as File;
      const foto = file.size ? await reduzir(file) : null;
      const r = await fetch("/api/pedidos", { method: "POST", body: JSON.stringify({ ...Object.fromEntries(f), foto, ...local }) });
      const d = await r.json();
      if (r.ok) setFeito(d);
      else setErro(d.erro);
    } catch {
      setErro("Não foi possível enviar. Verifica a ligação.");
    }
    setOcupado(false);
  }

  if (feito) return (
    <section className="mx-auto max-w-lg space-y-4 rounded-2xl border-t-4 border-positivo bg-white p-8 shadow-lg">
      <h1 className="text-2xl font-bold">Pedido recebido</h1>
      <p className="rounded-lg bg-azul-claro py-4 text-center text-2xl font-bold text-azul-escuro">{feito.id}</p>
      <div className="rounded-xl border border-dashed border-linha bg-fundo p-4">
        <p className="font-semibold text-aviso">Demonstração: este e-mail não foi enviado.</p>
        <p className="mt-2 text-suave">Para: {feito.email}</p>
        <p className="text-suave">Assunto: Pedido recebido, {feito.id}</p>
        <p className="mt-2">Recebemos o teu pedido. Usa a referência <b>{feito.id}</b> em Acompanhar pedido.</p>
      </div>
      <p>Copia e guarda a referência.</p>
      <a href="/participar/acompanhar" className="font-semibold text-azul">Acompanhar pedido</a>
    </section>
  );

  return (
    <div className="space-y-5">
      <Topo titulo="Comunicar um problema" texto="Diz o que se passa, onde é e como te contactamos." />
      <form onSubmit={enviar} className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section className={bloco}>
            <h2 className="text-lg font-bold">Os teus contactos</h2>
            <input name="nome" required minLength={5} maxLength={100} autoComplete="name" placeholder="Nome completo" className={campo} />
            <input name="email" type="email" required autoComplete="email" placeholder="E-mail" className={campo} />
            <input name="telefone" type="tel" required autoComplete="tel" placeholder="Telefone, ex.: 923 000 000" className={campo} />
            <p className="text-suave">Usados para tratar este pedido. Não aparecem no portal.</p>
          </section>
          <section className={bloco}>
            <h2 className="text-lg font-bold">O problema</h2>
            <select name="categoria" aria-label="Categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
            <textarea name="descricao" required maxLength={2000} rows={4} placeholder="Descreve o que aconteceu" className={campo} />
            <label className="block font-semibold">Fotografia (opcional)<input name="foto" type="file" accept="image/*" className={campo} /></label>
          </section>
        </div>
        <section className={bloco}>
          <h2 className="text-lg font-bold">Onde é?</h2>
          <select name="municipio" aria-label="Município" className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
          <input name="bairro" required maxLength={100} placeholder="Bairro ou aldeia" className={campo} />
          <MapaLocal aoEscolher={setLocal} />
          {erro && <p role="alert" className="text-critico">{erro}</p>}
          <button disabled={ocupado} className="w-full bg-azul py-3 text-base font-semibold text-white disabled:opacity-60">{ocupado ? "A enviar..." : "Enviar pedido"}</button>
        </section>
      </form>
    </div>
  );
}