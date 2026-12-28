"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export function Pendentes() {
  const [n, setN] = useState({ novos: 0, atrasados: 0 });
  useEffect(() => {
    const ler = () => fetch("/api/pendentes").then(async (r) => { if (r.ok) setN(await r.json()); }).catch(() => {});
    ler();
    const t = setInterval(ler, 60000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="flex gap-3">
      <Link href="/ocorrencias" className={n.novos ? "font-semibold text-aviso" : "text-suave"}>Novos: {n.novos}</Link>
      <Link href="/alertas" className={n.atrasados ? "font-semibold text-critico" : "text-suave"}>Atrasados: {n.atrasados}</Link>
    </span>
  );
}