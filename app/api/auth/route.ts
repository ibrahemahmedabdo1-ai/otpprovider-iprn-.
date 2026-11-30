import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkPassword, hashPassword, hmac } from "@/lib/crypto";
import { issue, verify } from "@/lib/otp";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return fail("Invalid request");
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const id = String(b.challengeId ?? ""), code = String(b.code ?? "");
  const strong = password.length >= 10 && password.length <= 128;
  try {
    if (b.action === "register") {
      if (!email.includes("@") || !strong || password !== b.confirm || b.terms !== true) return fail("Check the form fields");
      const u = await db.user.findUnique({ where: { email } });
      if (u?.verified) return fail("An account already exists. Please sign in instead.", 409);
      return NextResponse.json({ challengeId: await issue(email, "REGISTER", true, hashPassword(password)) });
    }
    if (b.action === "login") {
      const u = await db.user.findUnique({ where: { email } });
      if (!u?.verified || !checkPassword(password, u.passwordHash)) return fail("Invalid credentials", 401);
      return NextResponse.json({ challengeId: await issue(email, "LOGIN", true) });
    }
    if (b.action === "forgot") {
      const u = await db.user.findUnique({ where: { email } });
      return NextResponse.json({ challengeId: await issue(email, "RESET", !!u?.verified) });
    }
    if (b.action === "verify-register") {
      const c = await verify(id, code, "REGISTER");
      if (!c?.passwordHash) return fail("Invalid or expired code");
      await db.user.upsert({ where: { email: c.email },
        create: { email: c.email, passwordHash: c.passwordHash, verified: true },
        update: { passwordHash: c.passwordHash, verified: true } });
      return NextResponse.json({ ok: true });
    }
    if (b.action === "reset") {
      if (!strong) return fail("Password must be 10-128 characters");
      const c = await verify(id, code, "RESET");
      if (!c) return fail("Invalid or expired code");
      await db.$transaction([
        db.user.update({ where: { email: c.email }, data: { passwordHash: hashPassword(password) } }),
        db.session.deleteMany({ where: { user: { email: c.email } } }),
        db.challenge.updateMany({ where: { email: c.email }, data: { consumed: true } }),
      ]);
      return NextResponse.json({ ok: true });
    }
    if (b.action === "verify-login") {
      const c = await verify(id, code, "LOGIN");
      if (!c) return fail("Invalid or expired code");
      const u = await db.user.findUniqueOrThrow({ where: { email: c.email } });
      const token = randomBytes(32).toString("hex");
      await db.session.create({ data: { tokenHash: hmac(token), userId: u.id, expiresAt: new Date(Date.now() + 28_800_000) } });
      const res = NextResponse.json({ ok: true, role: u.role });
      res.cookies.set("session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 28800 });
      return res;
    }
    return fail("Unknown action");
  } catch (e) {
    if (e instanceof Error && e.message === "RATE") return fail("Please wait before requesting another code", 429);
    if (e instanceof Error && e.message === "MAIL_NOT_CONFIGURED") return fail("Email verification is not configured yet. Please contact the partner team.", 503);
    if (e instanceof Error && e.message === "MAIL_SEND_FAILED") return fail("The verification email could not be accepted by the mail provider. Please try again later.", 502);
    console.error(e);
    return fail("Request failed", 500);
  }
}
