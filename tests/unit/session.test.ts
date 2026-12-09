import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";

import { signSessionToken, verifySessionToken } from "@/lib/auth/session-token";

const SECRET = "test-session-secret-with-at-least-32-characters";
const WRONG_SECRET = "wrong-session-secret-with-at-least-32-chars";

describe("session tokens", () => {
  it("signs and verifies a valid session", async () => {
    const token = await signSessionToken("user_123", SECRET);
    const payload = await verifySessionToken(token, SECRET);

    expect(payload).toEqual({ userId: "user_123" });
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signSessionToken("user_123", SECRET);
    expect(await verifySessionToken(token, WRONG_SECRET)).toBeNull();
  });

  it("rejects tampered or malformed tokens", async () => {
    const token = await signSessionToken("user_123", SECRET);

    expect(await verifySessionToken(`${token}x`, SECRET)).toBeNull();
    expect(await verifySessionToken("not-a-jwt", SECRET)).toBeNull();
    expect(await verifySessionToken(undefined, SECRET)).toBeNull();
    expect(await verifySessionToken("x".repeat(5000), SECRET)).toBeNull();
  });

  it("rejects expired tokens", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expired = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject("user_123")
      .setIssuer("human-life-os")
      .setAudience("human-life-os-web")
      .setIssuedAt(now - 1000)
      .setExpirationTime(now - 500)
      .sign(new TextEncoder().encode(SECRET));

    expect(await verifySessionToken(expired, SECRET)).toBeNull();
  });

  it("requires a user id to sign", async () => {
    await expect(signSessionToken("", SECRET)).rejects.toThrow();
  });
});
