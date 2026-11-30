"use client";

import { useMemo, useState } from "react";

type Preview = { site: string; host: string; total: number; valid: number; invalid: number; duplicates: number; numbers: string[]; mode: string };
const input = "w-full rounded-xl border border-white/10 bg-[#091522] px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400";
const button = "rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40";

export default function BulkAutomationPage() {
  const [site, setSite] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);

  const canPreview = useMemo(() => /^https:\/\//i.test(site.trim()) && !!file && authorized && consent && !busy, [site, file, authorized, consent, busy]);

  async function inspect() {
    if (!canPreview || !file) return;
    setBusy(true); setError(""); setPreview(null);
    try {
      const body = new FormData();
      body.set("site", site.trim());
      body.set("file", file);
      body.set("authorized", "true");
      body.set("consent", "true");
      const response = await fetch("/api/admin/bulk-automation/preview", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر فحص الملف");
      setPreview(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ غير متوقع");
    } finally { setBusy(false); }
  }

  return <main dir="rtl" className="min-h-screen bg-[#07111d] px-4 py-8 text-slate-100 md:px-8">
    <div className="mx-auto max-w-6xl space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div><a href="/admin" className="text-xs text-cyan-300 hover:underline">← العودة إلى لوحة الإدارة</a><p className="mt-4 text-xs font-bold tracking-[.22em] text-cyan-300">OTPPROVIDER · AUTOMATION</p><h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Smart Bulk Automation</h1><p className="mt-2 text-sm text-slate-400">استقبال رابط موقع الشركة وملف أرقام حتى 100 رقم ومراجعتهما من السيرفر</p></div>
        <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3 text-left"><span className="block text-[10px] text-slate-400">إعداد النسخة الأولى</span><strong className="text-2xl text-cyan-300">100</strong><span className="mr-2 text-xs text-slate-400">رقم / مهمة</span></div>
      </header>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-2xl border border-white/10 bg-[#0d1a29] p-5 md:p-7">
          <div className="mb-6"><h2 className="text-lg font-bold">إنشاء مهمة جديدة</h2><p className="mt-1 text-xs text-slate-400">أدخل بيانات موقع متعاقد معك، ثم ارفع ملف TXT أو CSV.</p></div>
          <div className="space-y-5">
            <label className="block space-y-2"><span className="text-sm font-semibold">رابط موقع الشركة</span><input className={input} type="url" dir="ltr" placeholder="https://company.example/register" value={site} onChange={e => {setSite(e.target.value);setPreview(null);}} /></label>
            <label className="block space-y-2"><span className="text-sm font-semibold">ملف الأرقام</span><input className={input} type="file" accept=".txt,.csv,text/plain,text/csv" onChange={e => {setFile(e.target.files?.[0] || null);setPreview(null);}} /><span className="block text-[11px] text-slate-500">صيغة دولية موحدة E.164، رقم واحد في كل سطر أو عمود phone/number. الحد الأقصى 100 رقم وحجم الملف 1MB.</span>{file && <span className="block text-xs text-cyan-300">{file.name} · {(file.size/1024).toFixed(1)} KB</span>}</label>
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#091522] p-4">
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-slate-300"><input type="checkbox" className="mt-1 accent-cyan-400" checked={authorized} onChange={e=>setAuthorized(e.target.checked)} /><span>أؤكد أن شركتي لديها تفويض من مالك الموقع لأتمتة تدفق الاختبار المحدد.</span></label>
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-slate-300"><input type="checkbox" className="mt-1 accent-cyan-400" checked={consent} onChange={e=>setConsent(e.target.checked)} /><span>أؤكد وجود موافقة من أصحاب الأرقام على استلام رسائل الاختبار، وأن الاستخدام متوافق مع شروط الموقع.</span></label>
            </div>
            <button className={button+" w-full"} disabled={!canPreview} onClick={inspect}>{busy ? "جارٍ فحص الملف على السيرفر..." : "فحص الرابط والملف"}</button>
            {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-sm text-rose-300">{error}</p>}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#0d1a29] p-5"><h3 className="font-bold">مسار المعالجة</h3><ol className="mt-4 space-y-4 text-xs text-slate-300">{[["01","استقبال البيانات","الرابط والملف من لوحة الإدارة"],["02","فحص السيرفر","التحقق من الرابط، تنسيق الأرقام، التكرار والحد"],["03","مراجعة المهمة","عرض ملخص آمن قبل اعتماد أي تشغيل"],["04","التكامل المصرح","يُضاف لاحقًا لكل موقع بعد مراجعة طريقته وحدوده"]].map(x=><li key={x[0]} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cyan-400/10 font-bold text-cyan-300">{x[0]}</span><span><b className="block text-slate-100">{x[1]}</b><small className="mt-1 block text-slate-500">{x[2]}</small></span></li>)}</ol></div>
          <div className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5"><h3 className="text-sm font-bold text-amber-200">مهم — نسخة MVP</h3><p className="mt-2 text-xs leading-6 text-slate-300">هذه النسخة تفحص الملف والرابط وتعرض معاينة فقط. لا ترسل OTP ولا تشغّل صفحة تسجيل تلقائيًا بعد. لا يتم حفظ ملف الأرقام في قاعدة البيانات.</p></div>
        </aside>
      </section>

      {preview && <section className="rounded-2xl border border-emerald-300/20 bg-[#0d1a29] p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-[10px] font-bold tracking-widest text-emerald-300">SERVER VALIDATION COMPLETE</span><h2 className="mt-2 text-xl font-bold">نتيجة فحص المهمة</h2><p className="mt-1 text-xs text-slate-400" dir="ltr">{preview.host}</p></div><span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-200">معاينة فقط · لم يتم الإرسال</span></div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{[["إجمالي السطور",preview.total],["أرقام صالحة",preview.valid],["غير صالحة",preview.invalid],["مكررة",preview.duplicates]].map(x=><div key={x[0]} className="rounded-xl bg-[#091522] p-4"><span className="block text-xs text-slate-500">{x[0]}</span><strong className="mt-1 block text-2xl">{x[1]}</strong></div>)}</div>
        <h3 className="mt-6 text-sm font-bold">معاينة الأرقام بعد إخفاء معظم الخانات</h3><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">{preview.numbers.map((n,i)=><div key={i} dir="ltr" className="rounded-lg border border-white/5 bg-[#091522] px-3 py-2 text-left font-mono text-xs text-slate-300">{n}</div>)}</div>
        <p className="mt-4 text-xs text-slate-500">تم فحص الملف داخل طلب السيرفر، ثم إرجاع الأرقام بشكل مقنّع. لا يتم الاحتفاظ بنسخة من الملف.</p>
      </section>}
      <footer className="border-t border-white/10 pt-5 text-center text-[11px] text-slate-600">OTPProvider IPRN · Smart Bulk Automation · MVP 0.1</footer>
    </div>
  </main>;
}
