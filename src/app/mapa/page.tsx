"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useGuardado, semActivos, agora, campo, type Activo } from "@/lib/store";
import { useCentral } from "@/lib/central";
import { fechados } from "@/lib/fluxo";

type ActivoGeo = Activo & { lat?: number; lng?: number };

export default function Mapa() {
  const [activos, guardar] = useGuardado<ActivoGeo>("activos", semActivos);
  const { lista } = useCentral();
  const [escolhido, setEscolhido] = useState("");
  const [verActivos, setVerActivos] = useState(true);
  const [verPedidos, setVerPedidos] = useState(true);
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const aoClicar = useRef<(lat: number, lng: number) => void>(() => {});

  useEffect(() => {
    aoClicar.current = (lat, lng) => {
      if (!escolhido) return;
      guardar(activos.map((a) => (a.id === escolhido ? { ...a, lat, lng, historico: [...a.historico, `${agora()}: localização actualizada`] } : a)));
      setEscolhido("");
    };
  });

  useEffect(() => {
    const m = new maplibregl.Map({
      container: caixa.current!, center: [13.7, -9.12], zoom: 9,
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
    const marcas: maplibregl.Marker[] = [];
    const juntar = (marca: maplibregl.Marker, lng: number, lat: number, texto: string) =>
      marcas.push(marca.setLngLat([lng, lat]).setPopup(new maplibregl.Popup().setText(texto)).addTo(mapa.current!));
    if (verActivos) activos.forEach((a) => {
      if (a.lat == null) return;
      const color = a.estado === "Avariado" ? "#ac2118" : a.estado === "Funcional" ? "#1d7048" : "#1556a6";
      juntar(new maplibregl.Marker({ color }), a.lng!, a.lat, `${a.nome} (${a.estado})`);
    });
    if (verPedidos) lista.forEach((o) => {
      if (o.lat == null || fechados.includes(o.estado)) return;
      const ponto = document.createElement("div");
      ponto.style.cssText = "width:18px;height:18px;border-radius:50%;background:#e3a72f;border:3px solid #fff;box-shadow:0 1px 4px #0006;cursor:pointer";
      juntar(new maplibregl.Marker({ element: ponto }), o.lng!, o.lat, `${o.categoria}, ${o.bairro} (${o.estado})`);
    });
    return () => marcas.forEach((x) => x.remove());
  }, [activos, lista, verActivos, verPedidos]);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Mapa territorial</h1>
      <div className="flex flex-wrap items-center gap-4">
        <select value={escolhido} onChange={(e) => setEscolhido(e.target.value)} className={`${campo} max-w-sm`}>
          <option value="">Localizar um activo...</option>
          {activos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.id})</option>)}
        </select>
        <label><input type="checkbox" checked={verActivos} onChange={(e) => setVerActivos(e.target.checked)} /> Infraestruturas</label>
        <label><input type="checkbox" checked={verPedidos} onChange={(e) => setVerPedidos(e.target.checked)} /> Pedidos por fechar</label>
      </div>
      <p className="text-suave">{escolhido ? "Clica no mapa para marcar o local." : "Pinos: infraestruturas (vermelho se avariadas). Círculos amarelos: pedidos."}</p>
      <div ref={caixa} className="h-[65vh] rounded-lg border border-linha" />
    </div>
  );
}