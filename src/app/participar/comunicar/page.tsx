"use client";
import { useState } from "react";
import { campo, botao } from "@/lib/store";
import { categorias, municipios } from "@/lib/fluxo";

async function reduzir(ficheiro: File) {
  const img = await createImageBitmap(ficheiro);
  const escala = Math.min(1, 800 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  return tela.toDataURL("image/jpeg", 0.65);
}

export default function Comunicar() {
  const [local, setLocal] = useState<{ lat: number; lng: number }>();
  const [mensagem, setMensagem] = useState("");

  function localizar() {
    navigator.geolocation.getCurrentPosition(
      (p) => setLocal({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMensagem("Não foi possível obter a localização."));
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const f = new FormData(formulario);
    try {
      const ficheiro = f.get("foto") as File;
      const foto = ficheiro.size ? await reduzir(ficheiro) : null;
      const r = await fetch("/api/ocorrencias", { method: "POST", body: JSON.stringify({ ...Object.fromEntries(f), foto, ...local }) });
      if (!r.ok) throw new Error();
      setMensagem(`Pedido recebido. Guarda a tua referência: ${(await r.json()).id}`);
      formulario.reset();
      setLocal(undefined);
    } catch {
      setMensagem("Não foi possível enviar o pedido. Tenta novamente.");
    }
  }

  return (
    <form onSubmit={enviar} className="max-w-xl space-y-3 border border-linha bg-white p-5">
      <h1 className="text-xl font-semibold">Comunicar um problema</h1>
      <select name="categoria" className={campo}>{categorias.map((c) => <option key={c}>{c}</option>)}</select>
      <select name="municipio" className={campo}>{municipios.map((m) => <option key={m}>{m}</option>)}</select>
      <input name="bairro" required maxLength={100} placeholder="Bairro ou aldeia" className={campo} />
      <textarea name="descricao" required maxLength={2000} rows={4} placeholder="O que aconteceu e onde?" className={campo} />
      <label className="block">Fotografia (opcional)<input name="foto" type="file" accept="image/*" className="block" /></label>
      <button type="button" onClick={localizar} className="border border-azul px-3 py-1 text-azul">{local ? "Localização adicionada" : "Usar a minha localização"}</button>
      <p><button className={botao}>Enviar pedido</button></p>
      {mensagem && <p role="status" className="font-semibold">{mensagem}</p>}
    </form>
  );
}