import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hmac } from "@/lib/crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function isAdmin() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return false;
  const session = await db.session.findUnique({ where: { tokenHash: hmac(token) }, include: { user: true } });
  return !!session && session.expiresAt > new Date() && session.user.role === "ADMIN";
}

function mask(value: string) {
  return value.length < 8 ? "••••" : value.slice(0, 4) + "••••" + value.slice(-3);
}

function parseNumbers(source: string) {
  const rows = source.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const split = (line: string) => line.split(/[;,\t]/).map(cell => cell.trim().replace(/^["']|["']$/g, ""));
  const first = rows[0] ? split(rows[0]) : [];
  const headerIndex = first.findIndex(cell => /^(phone|mobile|number|telephone|msisdn)$/i.test(cell));
  const hasHeader = headerIndex >= 0;
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const unique = new Set<string>();
  const valid: string[] = [];
  let duplicates = 0;
  let invalid = 0;
  for (const row of dataRows) {
    const cells = split(row);
    const cell = hasHeader ? cells[headerIndex] : cells.find(value => /^\+?[0-9().\s-]{7,24}$/.test(value));
    if (!cell) { invalid++; continue; }
    const normalized = cell.replace(/[().\s-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) { invalid++; continue; }
    if (unique.has(normalized)) { duplicates++; continue; }
    unique.add(normalized); valid.push(normalized);
  }
  return { total: dataRows.length, valid, invalid, duplicates };
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production" && req.headers.get("origin") !== `https://${req.headers.get("host")}`)
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرح. سجل الدخول بحساب مدير." }, { status: 401 });
  try {
    const form = await req.formData();
    const site = String(form.get("site") ?? "").trim();
    const file = form.get("file");
    if (form.get("authorized") !== "true" || form.get("consent") !== "true")
      return NextResponse.json({ error: "يلزم تأكيد التفويض وموافقة أصحاب الأرقام." }, { status: 400 });
    let parsed: URL;
    try { parsed = new URL(site); } catch { return NextResponse.json({ error: "رابط الموقع غير صالح." }, { status: 400 }); }
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || !parsed.hostname.includes("."))
      return NextResponse.json({ error: "استخدم رابط HTTPS عام بدون بيانات دخول داخل الرابط." }, { status: 400 });
    if (!(file instanceof File) || file.size === 0 || file.size > 1_000_000)
      return NextResponse.json({ error: "ارفع ملف TXT أو CSV لا يتجاوز 1MB." }, { status: 400 });
    if (!/\.(txt|csv)$/i.test(file.name))
      return NextResponse.json({ error: "الصيغ المدعومة هي TXT وCSV فقط." }, { status: 400 });
    const source = await file.text();
    const result = parseNumbers(source);
    if (result.total === 0) return NextResponse.json({ error: "لم نعثر على أرقام. استخدم رقمًا دوليًا يبدأ بعلامة +." }, { status: 400 });
    if (result.total > 100) return NextResponse.json({ error: "الحد الأقصى للنسخة الأولى هو 100 رقم في المهمة." }, { status: 400 });
    return NextResponse.json({
      site: parsed.toString(), host: parsed.hostname, total: result.total,
      valid: result.valid.length, invalid: result.invalid, duplicates: result.duplicates,
      numbers: result.valid.map(mask), mode: "preview-only"
    });
  } catch (error) {
    console.error("bulk-automation-preview failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "تعذر فحص الملف. حاول مرة أخرى." }, { status: 500 });
  }
}
