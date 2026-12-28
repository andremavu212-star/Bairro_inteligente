"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { useGuardado, semActivos } from "@/lib/store";

async function reduzir(ficheiro: File) {
  const img = await createImageBitmap(ficheiro);
  const escala = Math.min(1, 900 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  return tela.toDataURL("image/jpeg", 0.65);
}

export default function Ficha() {
  const { id } = useParams<{ id: string }>();
  const [activos] = useGuardado("activos", semActivos);
  const [fotos, setFotos] = useState<{ id: number; foto: string }[]>([]);
  const [qr, setQr] = useState("");
  const activo = activos.find((a) => a.id === id);
  const carregar = useCallback(() => {
    fetch(`/api/fotos?activo=${id}`).then(async (r) => { if (r.ok) setFotos(await r.json()); });
  }, [id]);

  useEffect(() => {
    carregar();
    QRCode.toDataURL(window.location.href, { width: 200 }).then(setQr);
  }, [carregar]);

  async function juntar(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro) return;
    const r = await fetch("/api/fotos", { method: "POST", body: JSON.stringify({ activo: id, foto: await reduzir(ficheiro) }) });
    if (!r.ok) alert((await r.json()).erro);
    carregar();
  }

  if (!activo) return <p className="text-suave">A carregar, ou activo não encontrado.</p>;

  return (
    <div className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold">{activo.nome}</h1>
        <p className="text-suave">{activo.id}, {activo.categoria}, {activo.bairro}. Estado: {activo.estado}</p>
      </header>
      <div className="flex flex-wrap gap-5">
        {qr && (
          <figure className="border border-linha bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR Code de ${activo.id}`} />
            <a href={qr} download={`${activo.id}.png`} className="text-azul underline">Descarregar QR Code</a>
          </figure>
        )}
        <section className="min-w-60 flex-1 border border-linha bg-white p-4">
          <h2 className="mb-2 font-semibold">Histórico</h2>
          {activo.historico.map((h, i) => <p key={i} className="text-suave">{h}</p>)}
        </section>
      </div>
      <section className="space-y-3">
        <h2 className="font-semibold">Fotografias</h2>
        <input type="file" accept="image/*" onChange={juntar} />
        <div className="flex flex-wrap gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {fotos.map((f) => <img key={f.id} src={f.foto} alt="Fotografia do activo" className="h-40 rounded border border-linha" />)}
        </div>
      </section>
    </div>
  );
}