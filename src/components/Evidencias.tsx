"use client";
import { useState } from "react";

async function reduzir(ficheiro: File) {
  const img = await createImageBitmap(ficheiro);
  const escala = Math.min(1, 900 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  return tela.toDataURL("image/jpeg", 0.65);
}

export function Evidencias({ id }: { id: string }) {
  const [fotos, setFotos] = useState<{ id: number; foto: string }[]>([]);
  async function carregar() {
    const r = await fetch(`/api/fotos?activo=${id}`);
    if (r.ok) setFotos(await r.json());
  }
  async function juntar(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro) return;
    const r = await fetch("/api/fotos", { method: "POST", body: JSON.stringify({ activo: id, foto: await reduzir(ficheiro) }) });
    if (!r.ok) alert((await r.json()).erro);
    carregar();
  }
  return (
    <details onToggle={(e) => { if (e.currentTarget.open) carregar(); }}>
      <summary className="cursor-pointer text-azul">Evidências</summary>
      <input type="file" accept="image/*" onChange={juntar} />
      <div className="mt-2 flex flex-wrap gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {fotos.map((f) => <img key={f.id} src={f.foto} alt="Evidência" className="h-28 rounded" />)}
      </div>
    </details>
  );
}