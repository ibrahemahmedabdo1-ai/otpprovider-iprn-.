"use client";
import { useEffect, useState } from "react";
export default function BannerSlider({ ar }: { ar: boolean }) {
  const [data, setData] = useState<any>(null);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => { fetch("/api/banners").then((r) => (r.ok ? r.json() : null)).then(setData).catch(() => {}); }, []);
  const n = data?.banners.length ?? 0;
  const s = data?.settings ?? { intervalMs: 4000, speedMs: 700, effect: "slide", height: 220, autoplay: true };
  useEffect(() => {
    if (n < 2 || hold || !s.autoplay) return;
    const t = setTimeout(() => setI((i + 1) % n), s.intervalMs);
    return () => clearTimeout(t);
  }, [i, n, hold, s.autoplay, s.intervalMs]);
  if (!n) return null;
  return (
    <section className="relative overflow-hidden rounded-2xl border border-cyan-400/30" style={{ height: s.height }}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      {data.banners.map((b: any, k: number) => {
        const title = ar ? b.titleAr : b.titleEn;
        return (
          <a key={b.id} href={b.link || undefined} aria-hidden={k !== i} tabIndex={k === i ? 0 : -1}
            className="absolute inset-0 motion-reduce:!transition-none"
            style={{ transition: `all ${s.speedMs}ms ease`, pointerEvents: k === i ? "auto" : "none",
              opacity: s.effect === "fade" ? Number(k === i) : 1,
              transform: s.effect === "slide" ? `translateX(${(k - i) * 100}%)` : "none" }}>
            <img src={b.image} alt={title} className="h-full w-full object-cover" />
            {title && <span className="absolute inset-x-0 bottom-0 bg-black/50 p-3 pb-8 text-lg">{title}</span>}
          </a>);
      })}
      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
        {data.banners.map((b: any, k: number) => (
          <button key={b.id} aria-label={`Banner ${k + 1}`} onClick={() => setI(k)}
            className={`h-2 w-6 rounded-full ${k === i ? "bg-cyan-300" : "bg-white/40"}`} />))}
      </div>
    </section>
  );
}
