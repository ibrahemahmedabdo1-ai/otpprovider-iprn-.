"use client";
import { useEffect, useState } from "react";
import BannerSlider from "./BannerSlider";
const rows = {
  SMS: [["Country A", "+000 100 0001", "$0.0450", "DLR Confirmed"]],
  VOICE: [["Country B", "+000 200 0001", "$0.0300", "60/60"]],
};
export default function Home() {
  const [ar, setAr] = useState(false);
  const [svc, setSvc] = useState<"SMS" | "VOICE">("SMS");
  const [paused, setPaused] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setN((v) => v + 1), 1500);
    return () => clearInterval(t);
  }, [paused]);
  const t = (en: string, a: string) => (ar ? a : en);
  const btn = "rounded-lg border border-cyan-400/40 bg-white/5 px-4 py-2";
  return (
    <main dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"} className="mx-auto max-w-5xl p-4 space-y-6">
      <header className="flex flex-wrap items-center gap-3">
        <b className="me-auto text-cyan-300">otpprovider.iprn <small>Code Empire, Hong Kong</small></b>
        {(["SMS", "VOICE"] as const).map((s) => (
          <button key={s} aria-pressed={svc === s} onClick={() => setSvc(s)} className={`${btn} ${svc === s ? "!bg-blue-600" : ""}`}>
            {s === "SMS" ? "Premium SMS" : "Voice IPRN"}
          </button>))}
        <button className={btn} onClick={() => setAr(!ar)}>{ar ? "EN" : "AR"}</button>
      </header>
      <h1 className="text-center text-4xl font-bold">{svc === "SMS" ? t("Premium SMS numbers", "أرقام الرسائل المميزة") : t("Voice IPRN numbers", "أرقام الصوت IPRN")}</h1>
      <nav className="flex flex-wrap justify-center gap-3">
        {[["Test Numbers", "أرقام الاختبار"], ["Available Numbers", "الأرقام المتاحة"], ["Hot Termination", "الأكثر طلباً"], ["New Termination", "الجديد"]].map(([en, a]) => (
          <a key={en} href="#numbers" className={btn}>{t(en, a)}</a>))}
      </nav>
      <BannerSlider ar={ar} />
      <div id="numbers" className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur"><table className="w-full text-start">
        <thead><tr>{[t("Country", "الدولة"), t("Number", "الرقم"), t("Payout", "العائد"), t("Terms", "الشروط")].map((h) => <th key={h} className="p-2 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows[svc].map((r) => <tr key={r[1]} className="border-t border-white/10">{r.map((c, i) => <td key={i} className="p-2" dir="auto">{i ? c : `[DEMO] ${c}`}</td>)}</tr>)}</tbody>
      </table></div>
      <section className="rounded-xl border border-white/10 bg-white/5 p-4">
        <p>{t("[DEMO] Simulated events, not real traffic or revenue", "[تجريبي] أحداث محاكاة وليست حركة أو إيرادات حقيقية")}</p>
        <p className="text-3xl text-cyan-300">{n} / ${(n * 0.045).toFixed(3)}</p>
        <button className={btn} onClick={() => setPaused(!paused)}>{paused ? t("Resume", "استئناف") : t("Pause", "إيقاف مؤقت")}</button>
      </section>
      <footer className="text-sm opacity-70">© 2026 otpprovider.iprn — Code Empire. All rights reserved.</footer>
    </main>
  );
}
