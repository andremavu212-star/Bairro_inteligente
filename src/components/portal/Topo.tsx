function curva(i: number) {
  const p = Array.from({ length: 72 }, (_, k) => {
    const a = (k / 72) * Math.PI * 2;
    const r = (20 + i * 28) * (1 + 0.13 * Math.sin(3 * a + i * 0.3) + 0.07 * Math.sin(5 * a - i * 0.45));
    return `${(900 + r * Math.cos(a) * 1.3).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${p.join("L")}Z`;
}

export function Topo({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden rounded-2xl text-white" style={{ background: "radial-gradient(120% 140% at 80% 20%, #17457c, #0b2545 55%, #07182f)" }}>
      <svg aria-hidden="true" viewBox="0 0 1100 260" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full" fill="none">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={curva(i)} stroke={i === 3 ? "#e3a72f" : "#9cc4f0"} strokeOpacity={i === 3 ? 0.4 : 0.14} />)}
      </svg>
      <div className="relative px-6 py-9 md:px-10">
        <h1 className="text-3xl font-bold">{titulo}</h1>
        <p className="mt-2 max-w-xl text-base text-white/80">{texto}</p>
        {children && <div className="mt-5 max-w-xl">{children}</div>}
      </div>
    </header>
  );
}