import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be 32+ characters");
  return s;
}
export const hmac = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
export function hashPassword(p: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(p, salt, 64).toString("hex")}`;
}
export const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const checkPassword = (p: string, h: string) => same(hashPassword(p, h.split(":")[0]), h);
