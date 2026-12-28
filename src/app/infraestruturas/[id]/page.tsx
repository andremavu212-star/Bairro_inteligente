"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { useGuardado, semActivos } from "@/lib/store";

const semFotos: string[] = [];

async function reduzir(ficheiro: File) {
  const img = await createImageBitmap(ficheiro);
  const escala = Math.min(1, 900 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  return tela.toDataURL("image/jpeg", 0.7);
}

export default function Ficha() {
  const { id } = useParams<{ id: string }>();
  const [activos] = useGuardado("activos", semActivos);
  const [fotos, guardarFotos] = useGuardado(`fotos-${id}`, semFotos);
  const [qr, setQr] = useState("");
  const activo = activos.find((a) => a.id === id);

  useEffect(() => {
    QRCode.toDataURL(window.location.href, { width: 220 }).then(setQr);
  }, [id]);

  async function juntar(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro) return;
    try {
      guardarFotos([...fotos, await reduzir(ficheiro)]);
    } catch {
      alert("Não foi possível guardar a fotografia. O armazenamento pode estar cheio.");
    }
  }

  if (!activo) return <p className="text-suave">Activo não encontrado neste navegador.</p>;

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{activo.nome}</h1>
        <p className="text-suave">{activo.id}, {activo.categoria}, {activo.bairro}. Estado: {activo.estado}</p>
      </header>
      <div className="flex flex-wrap gap-6">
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
          {fotos.map((f, i) => <img key={i} src={f} alt={`Fotografia ${i + 1}`} className="h-40 border border-linha" />)}
        </div>
      </section>
    </div>
  );
}