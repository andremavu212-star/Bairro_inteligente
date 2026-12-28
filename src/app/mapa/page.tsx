"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useGuardado, semActivos, agora, campo, type Activo } from "@/lib/store";

type ActivoGeo = Activo & { lat?: number; lng?: number };

export default function Mapa() {
  const [activos, guardar] = useGuardado<ActivoGeo>("activos", semActivos);
  const [escolhido, setEscolhido] = useState("");
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const aoClicar = useRef<(lat: number, lng: number) => void>(() => {});

  useEffect(() => {
    aoClicar.current = (lat, lng) => {
      if (!escolhido) return;
      guardar(activos.map((a) => (a.id === escolhido ? { ...a, lat, lng, historico: [...a.historico, `${agora()}: localização ${lat.toFixed(5)}, ${lng.toFixed(5)}`] } : a)));
      setEscolhido("");
    };
  });

  useEffect(() => {
    const m = new maplibregl.Map({
      container: caixa.current!,
      center: [13.7, -9.12],
      zoom: 9,
      style: {
        version: 8,
        sources: { osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, attribution: "© OpenStreetMap" } },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
    });
    m.addControl(new maplibregl.NavigationControl());
    m.on("click", (e) => aoClicar.current(e.lngLat.lat, e.lngLat.lng));
    mapa.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    const marcas = activos.filter((a) => a.lat != null).map((a) =>
      new maplibregl.Marker({ color: a.estado === "Avariado" ? "#ac2118" : a.estado === "Funcional" ? "#1d7048" : "#174a8b" })
        .setLngLat([a.lng!, a.lat!])
        .setPopup(new maplibregl.Popup().setText(`${a.nome} (${a.estado})`))
        .addTo(mapa.current!));
    return () => marcas.forEach((x) => x.remove());
  }, [activos]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Mapa territorial</h1>
      <select value={escolhido} onChange={(e) => setEscolhido(e.target.value)} className={`${campo} max-w-md`}>
        <option value="">Localizar um activo...</option>
        {activos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.id})</option>)}
      </select>
      <p className="text-suave">{escolhido ? "Clica no mapa para marcar o local." : "Verde: funcional. Vermelho: avariado. Azul: outros estados."}</p>
      <div ref={caixa} className="h-[65vh] border border-linha" />
    </div>
  );
}