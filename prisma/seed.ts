import { db } from "../lib/db";
import { hashPassword } from "../lib/crypto";
import { creditConfirmed } from "../lib/ledger";
async function main() {
  const pw = process.env.SEED_PASSWORD, domain = process.env.SEED_EMAIL_DOMAIN;
  if (!pw || pw.length < 10 || !domain) throw new Error("Set SEED_PASSWORD and SEED_EMAIL_DOMAIN");
  for (const role of ["ADMIN", "SUPPORT", "CLIENT"] as const) {
    const email = ((role === "ADMIN" && process.env.SEED_ADMIN_EMAIL) || `${role.toLowerCase()}@${domain}`).toLowerCase();
    const u = await db.user.upsert({ where: { email }, update: {},
      create: { email, role, verified: true, passwordHash: hashPassword(pw) } });
    if (role === "CLIENT") await creditConfirmed(u.id, "DEMO-msg-1", "12.50");
  }
  if (!(await db.banner.count())) await db.banner.createMany({ data: ["#0e7490", "#1d4ed8", "#4338ca"].map((c, order) => ({
    order, titleEn: `[DEMO] Banner ${order + 1}`, titleAr: `[تجريبي] بانر ${order + 1}`,
    image: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300"><rect width="1200" height="300" fill="${c}"/></svg>`),
  })) });
  await db.demoNumber.createMany({ skipDuplicates: true, data: [
    { service: "SMS", country: "[DEMO] Country A", number: "+000 100 0001", rate: "0.0450", terms: "DLR Confirmed" },
    { service: "VOICE", country: "[DEMO] Country B", number: "+000 200 0001", rate: "0.0300", terms: "60/60" },
  ] });
}
main().finally(() => db.$disconnect());
