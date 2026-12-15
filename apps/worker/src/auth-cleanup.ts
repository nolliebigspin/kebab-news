import { db, session, verification } from "@kebab/db";
import { lte, sql } from "drizzle-orm";

// Expiration alone prevents login but does not erase abandoned records.
export async function deleteExpiredAuthData() {
  await db.transaction(async (tx) => {
    await tx.delete(verification).where(lte(verification.expiresAt, sql`now()`));
    await tx.delete(session).where(lte(session.expiresAt, sql`now()`));
  });
}
