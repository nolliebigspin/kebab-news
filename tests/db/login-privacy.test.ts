import { db, session, user, verification } from "@kebab/db";
import { eq, like } from "drizzle-orm";
import { afterEach, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => {
  process.env.BETTER_AUTH_URL = "https://kebab.test";
  process.env.BETTER_AUTH_SECRET = "unit-tests-only-kebab-news-secret-1234";
  return { send: vi.fn<(email: string, url: string) => Promise<void>>() };
});
vi.mock("../../packages/auth/src/mailer", () => ({ sendMagicLinkEmail: send }));

const email = `test-${crypto.randomUUID()}@kebab.test`;
const ownVerification = like(verification.value, `%${email}%`);

afterEach(async () => {
  await db.delete(user).where(eq(user.email, email));
  await db.delete(verification).where(ownVerification);
});

it("stores only a hashed sign-in token and omits IP and user agent from the session", async () => {
  const { auth } = await import("../../packages/auth/src/index");
  const headers = new Headers({ "user-agent": "TestBrowser", "x-forwarded-for": "192.0.2.1" });
  await auth.api.signInMagicLink({ body: { email }, headers });
  const link = new URL(send.mock.calls[0][1]);
  const token = link.searchParams.get("token");
  if (!token) throw new Error("Missing token");
  const [record] = await db.select().from(verification).where(ownVerification);
  expect(record.identifier).not.toContain(token);
  expect(record.value).not.toContain(token);
  expect(record.expiresAt.getTime() - record.createdAt.getTime()).toBeCloseTo(300000, -4);

  const result = await auth.api.magicLinkVerify({ query: { token }, headers });
  const [stored] = await db.select().from(session).where(eq(session.userId, result.user.id));
  expect(stored.ipAddress).toBeNull();
  expect(stored.userAgent).toBeNull();
  expect(await db.select().from(verification).where(ownVerification)).toHaveLength(0);
});
