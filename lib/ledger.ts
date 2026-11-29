import { Prisma } from "@prisma/client";
import { db } from "./db";
/** Call only after a verified DLR/CDR. eventId = message_id or call_id, namespaced by supplier. */
export async function creditConfirmed(userId: string, eventId: string, value: string) {
  const amount = new Prisma.Decimal(value);
  if (!amount.gt(0)) throw new Error("Amount must be positive");
  try {
    await db.$transaction(async (tx) => {
      for (const [bucket, delta] of [["AVAILABLE", amount], ["CLEARING", amount.neg()]] as const) {
        const a = await tx.walletAccount.upsert({
          where: { userId_bucket: { userId, bucket } },
          create: { userId, bucket, balance: delta },
          update: { balance: { increment: delta } },
        });
        await tx.ledgerEntry.create({ data: { eventId, accountId: a.id, amount: delta } });
      }
    });
    return "posted";
  } catch (e) {
    // A repeated event rolls the whole transaction back.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002" &&
        (await db.ledgerEntry.findFirst({ where: { eventId, account: { userId } } }))) return "duplicate";
    throw e;
  }
}
