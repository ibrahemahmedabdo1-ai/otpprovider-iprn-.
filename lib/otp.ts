import { randomInt, randomUUID } from "crypto";
import type { Purpose } from "@prisma/client";
import { db } from "./db";
import { hmac, same } from "./crypto";

export async function issue(email: string, purpose: Purpose, real: boolean, passwordHash?: string) {
  if (real && (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM)) throw new Error("MAIL_NOT_CONFIGURED");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const id = randomUUID();
  // Serializable: parallel requests cannot bypass the cooldown.
  await db.$transaction(async (tx) => {
    const recent = await tx.challenge.findMany({
      where: { email, createdAt: { gt: new Date(Date.now() - 3_600_000) } },
      orderBy: { createdAt: "desc" },
    });
    if (recent.length >= 5 || (recent[0] && Date.now() - recent[0].createdAt.getTime() < 60_000))
      throw new Error("RATE");
    await tx.challenge.updateMany({ where: { email, purpose }, data: { consumed: true } });
    await tx.challenge.create({ data: { id, email, purpose, real, passwordHash,
      codeHash: hmac(id + code), expiresAt: new Date(Date.now() + 300_000) } });
  }, { isolationLevel: "Serializable" });
  if (real) {
    try {
      const sent = await send(email, code);
      if (!sent) throw new Error("MAIL_SEND_FAILED");
    } catch {
      await db.challenge.updateMany({ where: { id }, data: { consumed: true } });
      throw new Error("MAIL_SEND_FAILED");
    }
  }
  return id;
}

async function send(to: string, code: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") console.log(`[DEV OTP] ${to}: ${code}`);
    else console.error("RESEND_API_KEY missing");
    return false;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject: "Your verification code", text: `Code: ${code} (5 minutes)` }),
  });
  if (!r.ok) { console.error("Mail failed", r.status); return false; }
  return true;
}

export async function verify(id: string, code: string, purpose: Purpose) {
  const claimed = await db.challenge.updateMany({
    where: { id, purpose, consumed: false, attempts: { lt: 5 }, expiresAt: { gt: new Date() } },
    data: { attempts: { increment: 1 } },
  });
  if (!claimed.count) return null;
  const c = await db.challenge.findUniqueOrThrow({ where: { id } });
  if (!same(c.codeHash, hmac(id + code)) || !c.real) return null;
  const used = await db.challenge.updateMany({ where: { id, consumed: false }, data: { consumed: true } });
  return used.count ? c : null;
}
