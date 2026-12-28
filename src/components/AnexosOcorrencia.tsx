"use client";
import { useSyncExternalStore } from "react";

export function AnexosOcorrencia({ ocorrencia }: { ocorrencia: { id: string; lat?: number; lng?: number } }) {
  const foto = useSyncExternalStore(() => () => {}, () => localStorage.getItem(`foto-${ocorrencia.id}`), () => null);
  const { lat, lng } = ocorrencia;
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto && <img src={foto} alt="Fotografia enviada" className="h-32" />}
      {lat != null && <a className="text-azul underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`}>Ver local no mapa</a>}
    </div>
  );
}