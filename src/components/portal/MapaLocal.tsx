"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function MapaLocal({ aoEscolher }: { aoEscolher: (p: { lat: number; lng: number }) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const marca = useRef<maplibregl.Marker | null>(null);
  const [q, setQ] = useState("");
  const [achados, setAchados] = useState<{ place_id: number; display_name: string; lat: string; lon: string }[]>([]);
  const [nota, setNota] = useState("Pesquisa um lugar ou toca no mapa.");

  function marcar(lat: number, lng: number, zoom?: number) {
    marca.current?.remove();
    marca.current = new maplibregl.Marker({ color: "#ac2118" }).setLngLat([lng, lat]).addTo(mapa.current!);
    if (zoom) mapa.current!.flyTo({ center: [lng, lat], zoom });
    aoEscolher({ lat, lng });
    setAchados([]);
    setNota("Local marcado. Toca no mapa para corrigir.");
  }
  const clicar = useRef(marcar);
  useEffect(() => { clicar.current = marcar; });
  useEffect(() => {
    const m = new maplibregl.Map({
      container: caixa.current!, center: [13.7, -9.12], zoom: 9,
      style: { version: 8, sources: { osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, attribution: "© OpenStreetMap" } }, layers: [{ id: "osm", type: "raster", source: "osm" }] },
    });
    m.addControl(new maplibregl.NavigationControl());
    m.on("click", (e) => clicar.current(e.lngLat.lat, e.lngLat.lng));
    mapa.current = m;
    return () => m.remove();
  }, []);

  async function procurar() {
    if (q.trim().length < 3) return;
    setNota("A procurar...");
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=ao&limit=5&q=${encodeURIComponent(q)}`);
      const d = await r.json();
      setAchados(d);
      setNota(d.length ? "Escolhe um resultado." : "Não encontrado. Toca directamente no mapa.");
    } catch {
      setNota("Pesquisa indisponível. Toca directamente no mapa.");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); procurar(); } }} placeholder="Procurar lugar, ex.: Catete" aria-label="Procurar lugar" className="w-full border border-linha px-3 py-2.5" />
        <button type="button" onClick={procurar} className="bg-azul-escuro px-4 text-white">Procurar</button>
      </div>
      {achados.map((a) => <button type="button" key={a.place_id} onClick={() => marcar(+a.lat, +a.lon, 15)} className="block w-full border border-linha px-3 py-2 text-left hover:bg-azul-claro">{a.display_name}</button>)}
      <div ref={caixa} className="h-80 overflow-hidden rounded-xl border border-linha" />
      <p role="status" className="text-suave">{nota}</p>
      <button type="button" className="font-semibold text-azul" onClick={() => navigator.geolocation.getCurrentPosition((p) => marcar(p.coords.latitude, p.coords.longitude, 16), () => setNota("Não foi possível obter a tua localização."))}>Usar a minha localização</button>
    </div>
  );
}