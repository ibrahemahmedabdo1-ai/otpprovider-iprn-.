import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hmac } from "@/lib/crypto";
export const dynamic = "force-dynamic";

async function isAdmin() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return false;
  const s = await db.session.findUnique({ where: { tokenHash: hmac(token) }, include: { user: true } });
  return !!s && s.expiresAt > new Date() && s.user.role === "ADMIN";
}
export async function GET(req: Request) {
  const all = new URL(req.url).searchParams.has("all");
  if (all && !(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [banners, settings] = await Promise.all([
    db.banner.findMany({ where: all ? {} : { active: true }, orderBy: { order: "asc" } }),
    db.sliderSetting.findUnique({ where: { id: 1 } }),
  ]);
  return NextResponse.json({ banners, settings });
}
const clamp = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v) || min)));
export async function PUT(req: Request) {
  if (req.headers.get("origin") !== `https://${req.headers.get("host")}` && process.env.NODE_ENV === "production")
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => null);
  const list: any[] = Array.isArray(b?.banners) ? b.banners : [];
  const okImg = (s: unknown) => typeof s === "string" && s.length < 700_000 && /^(https:\/\/|data:image\/(png|jpeg|webp|svg\+xml)[;,])/.test(s);
  const okLink = (s: string) => s === "" || /^(https:\/\/|\/(?!\/))/.test(s);
  if (!list.length || list.length > 6 || !list.every((x) => okImg(x?.image) && okLink(String(x.link ?? ""))))
    return NextResponse.json({ error: "1-6 banners, images under 500 KB, links start with https:// or /" }, { status: 400 });
  const s = b.settings ?? {};
  const settings = { intervalMs: clamp(s.intervalMs, 1500, 30000), speedMs: clamp(s.speedMs, 100, 3000),
    height: clamp(s.height, 120, 500), effect: s.effect === "fade" ? "fade" : "slide", autoplay: !!s.autoplay };
  await db.$transaction([
    db.banner.deleteMany(),
    db.banner.createMany({ data: list.map((x, order) => ({ order, image: x.image, link: String(x.link ?? ""),
      titleEn: String(x.titleEn ?? "").slice(0, 120), titleAr: String(x.titleAr ?? "").slice(0, 120), active: !!x.active })) }),
    db.sliderSetting.upsert({ where: { id: 1 }, create: { id: 1, ...settings }, update: settings }),
  ]);
  return NextResponse.json({ ok: true });
}
