"use client";
import { useEffect, useState } from "react";
const box = "w-full rounded-lg border border-white/20 bg-white/5 p-2";
const btn = "rounded-lg bg-blue-600 px-4 py-2";
export default function Admin() {
  const [data, setData] = useState<any>(null);
  const [f, setF] = useState({ email: "", password: "", code: "", challengeId: "" });
  const [msg, setMsg] = useState("");
  const load = async () => {
    const r = await fetch("/api/banners?all=1");
    if (!r.ok) return;
    const d = await r.json();
    setData({ banners: d.banners, settings: d.settings ?? { intervalMs: 4000, speedMs: 700, effect: "slide", height: 220, autoplay: true } });
  };
  useEffect(() => { load(); }, []);
  const send = async (url: string, method: string, body: object) => {
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? "تم" : j.error ?? "فشل الطلب");
    return r.ok ? j : null;
  };
  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    const j = await send("/api/auth", "POST", { ...f, action: f.challengeId ? "verify-login" : "login" });
    if (j?.challengeId) setF({ ...f, challengeId: j.challengeId });
    else if (j) load();
  };
  if (!data) return (
    <form dir="rtl" onSubmit={login} className="mx-auto max-w-sm space-y-3 p-4">
      <h1 className="text-2xl">دخول الأدمن</h1>
      {!f.challengeId ? (<>
        <input className={box} type="email" placeholder="البريد" required onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className={box} type="password" placeholder="كلمة المرور" required onChange={(e) => setF({ ...f, password: e.target.value })} />
      </>) : <input className={box} inputMode="numeric" placeholder="رمز التحقق من البريد" required onChange={(e) => setF({ ...f, code: e.target.value })} />}
      <button className={btn}>{f.challengeId ? "تأكيد الرمز" : "إرسال الرمز"}</button>
      <p role="status">{msg}</p>
    </form>);
  const { banners, settings: s } = data;
  const edit = (k: number, p: object) => setData({ ...data, banners: banners.map((b: any, j: number) => (j === k ? { ...b, ...p } : b)) });
  const set = (p: object) => setData({ ...data, settings: { ...s, ...p } });
  const upload = (k: number, file?: File) => {
    if (!file) return;
    if (file.size > 500_000) return setMsg("الصورة أكبر من 500 كيلوبايت");
    const r = new FileReader();
    r.onload = () => edit(k, { image: r.result });
    r.readAsDataURL(file);
  };
  const move = (k: number) => { const a = [...banners]; [a[k - 1], a[k]] = [a[k], a[k - 1]]; setData({ ...data, banners: a }); };
  return (
    <main dir="rtl" className="mx-auto max-w-xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl">التحكم في البانرات</h1><a href="/admin/bulk-automation" className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200">Smart Bulk Automation ↗</a></div>
      {([["intervalMs", "مدة عرض الصورة (مللي ثانية)"], ["speedMs", "سرعة الانتقال (مللي ثانية)"], ["height", "ارتفاع البانر (بكسل)"]] as const).map(([k, label]) => (
        <label key={k} className="block">{label}<input className={box} type="number" value={s[k]} onChange={(e) => set({ [k]: Number(e.target.value) })} /></label>))}
      <label className="block">الحركة<select className={box + " text-black"} value={s.effect} onChange={(e) => set({ effect: e.target.value })}><option value="slide">انزلاق</option><option value="fade">تلاشي</option></select></label>
      <label className="block"><input type="checkbox" checked={s.autoplay} onChange={(e) => set({ autoplay: e.target.checked })} /> تشغيل تلقائي</label>
      {banners.map((b: any, k: number) => (
        <fieldset key={k} className="space-y-2 rounded-xl border border-white/20 p-3">
          <img src={b.image} alt="" className="h-24 w-full rounded object-cover" />
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(k, e.target.files?.[0])} />
          {([["image", "رابط الصورة"], ["titleAr", "العنوان بالعربية"], ["titleEn", "العنوان بالإنجليزية"], ["link", "رابط عند الضغط"]] as const).map(([key, label]) => (
            <input key={key} className={box} aria-label={label} placeholder={label} value={b[key]} onChange={(e) => edit(k, { [key]: e.target.value })} />))}
          <label className="me-3"><input type="checkbox" checked={b.active} onChange={(e) => edit(k, { active: e.target.checked })} /> ظاهر</label>
          {k > 0 && <button className="me-3 underline" onClick={() => move(k)}>تحريك لأعلى</button>}
          <button className="underline" onClick={() => setData({ ...data, banners: banners.filter((_: any, j: number) => j !== k) })}>حذف</button>
        </fieldset>))}
      {banners.length < 6 && <button className={btn + " me-3"} onClick={() => setData({ ...data, banners: [...banners, { image: "", titleAr: "", titleEn: "", link: "", active: true }] })}>إضافة بانر</button>}
      <button className={btn} onClick={() => send("/api/banners", "PUT", data)}>حفظ التغييرات</button>
      <p role="status">{msg}</p>
    </main>);
}
