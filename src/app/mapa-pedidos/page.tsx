"use client";
import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useDesempenho } from "@/lib/desempenho";

export default function MapaPedidos() {
  const { linhas, nota } = useDesempenho();
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const comLocal = linhas.filter((l) => l.lat != null && l.lng != null);

  useEffect(() => {
    const m = new maplibregl.Map({
      container: caixa.current!, center: [13.7, -9.12], zoom: 9,
      style: { version: 8, sources: { osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, attribution: "© OpenStreetMap" } }, layers: [{ id: "osm", type: "raster", source: "osm" }] },
    });
    m.addControl(new maplibregl.NavigationControl());
    mapa.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    const marcas = linhas.filter((l) => l.lat != null && l.lng != null).map((l) =>
      new maplibregl.Marker({ color: l.estado === "Resolvida" ? "#1d7048" : l.estado === "Aberta" ? "#ac2118" : l.estado === "Rejeitada" ? "#576378" : "#e3a72f" })
        .setLngLat([l.lng!, l.lat!])
        .setPopup(new maplibregl.Popup().setText(`${l.categoria}, ${l.bairro}. ${l.estado} (${l.id})`))
        .addTo(mapa.current!));
    return () => marcas.forEach((x) => x.remove());
  }, [linhas]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Mapa de pedidos</h1>
      <p className="text-suave">{nota || `${comLocal.length} de ${linhas.length} pedidos com localização. Vermelho: aberto. Amarelo: em tratamento. Verde: resolvido. Cinzento: rejeitado.`}</p>
      <div ref={caixa} className="h-[65vh] overflow-hidden rounded-xl border border-linha" />
    </div>
  );
}