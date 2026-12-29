"use client";
import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

export default function LerQR() {
  const video = useRef<HTMLVideoElement>(null);
  const [nota, setNota] = useState("Aponta a câmara para o QR Code do activo.");

  useEffect(() => {
    let fluxo: MediaStream | undefined;
    let espera = 0;
    let fim = false;
    const tela = document.createElement("canvas");
    function ler() {
      const v = video.current;
      if (fim || !v) return;
      if (v.videoWidth) {
        tela.width = v.videoWidth;
        tela.height = v.videoHeight;
        const ctx = tela.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(v, 0, 0);
        const img = ctx.getImageData(0, 0, tela.width, tela.height);
        const qr = jsQR(img.data, img.width, img.height);
        if (qr) {
          const achado = qr.data.match(/\/infraestruturas\/([A-Za-z0-9-]+)\/?$/);
          if (achado) { location.href = `/infraestruturas/${achado[1]}`; return; }
          setNota("Este QR Code não é de um activo.");
        }
      }
      espera = window.setTimeout(ler, 250);
    }
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: "environment" } })
      .then(async (s) => {
        if (fim) return s.getTracks().forEach((t) => t.stop());
        fluxo = s;
        video.current!.srcObject = s;
        await video.current!.play();
        ler();
      })
      .catch(() => setNota("Não foi possível abrir a câmara. Autoriza o acesso nas definições do navegador."));
    return () => {
      fim = true;
      clearTimeout(espera);
      fluxo?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="max-w-md space-y-3">
      <h1 className="text-2xl font-semibold">Ler QR Code</h1>
      <video ref={video} playsInline muted className="aspect-square w-full rounded-xl bg-azul-escuro object-cover" />
      <p role="status">{nota}</p>
    </div>
  );
}