import { db } from "../lib/db";
import { hashPassword } from "../lib/crypto";

async function main() {
  const password = process.env.SEED_PASSWORD;
  const domain = process.env.SEED_EMAIL_DOMAIN;
  if (!password || password.length < 10 || !domain) {
    throw new Error("Set SEED_PASSWORD (10+ characters) and SEED_EMAIL_DOMAIN before seeding admin/support accounts.");
  }
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || `admin@${domain}`).toLowerCase();
  const supportEmail = `support@${domain}`.toLowerCase();
  for (const [email, role] of [[adminEmail, "ADMIN"], [supportEmail, "SUPPORT"]] as const) {
    await db.user.upsert({
      where: { email },
      update: {},
      create: { email, role, verified: true, passwordHash: hashPassword(password) },
    });
  }
  // No demo clients, wallet credits, banners, sample numbers or test routes are seeded.
}
main().finally(() => db.$disconnect());
