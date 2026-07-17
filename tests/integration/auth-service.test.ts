import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";
import { sqlite } from "@/db/client";
import { authenticate, createSession, deleteSession, getSessionUser, saveUser } from "@/modules/auth/service";

const email = `auth-${randomUUID()}@example.com`;
let userId = "";

afterAll(() => {
  if (userId) {
    sqlite.prepare("DELETE FROM sessions WHERE user_id=?").run(userId);
    sqlite.prepare("DELETE FROM users WHERE id=?").run(userId);
  }
});

it("authenticates an active account and resolves its server session", async () => {
  userId = await saveUser({ name:"Test User", email, password:"test-password-123", role:"USER", permissions:["DOCUMENTS_VIEW"] });
  expect(await authenticate(email,"wrong-password")).toBeNull();
  const user = await authenticate(email,"test-password-123");
  expect(user).toMatchObject({ id:userId, email, role:"USER", permissions:["DOCUMENTS_VIEW"] });
  const session = createSession(userId);
  expect(getSessionUser(session.token)).toMatchObject({ id:userId });
  deleteSession(session.token);
  expect(getSessionUser(session.token)).toBeNull();
});
