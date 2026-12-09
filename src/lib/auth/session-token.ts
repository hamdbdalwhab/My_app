import { SignJWT, jwtVerify } from "jose";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const SESSION_ISSUER = "human-life-os";
const SESSION_AUDIENCE = "human-life-os-web";
const secretEncoder = new TextEncoder();

export type SessionPayload = {
  userId: string;
};

export async function signSessionToken(
  userId: string,
  secret: string,
): Promise<string> {
  if (!userId) {
    throw new Error("A user id is required to sign a session.");
  }

  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretEncoder.encode(secret));
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string,
): Promise<SessionPayload | null> {
  if (!token || token.length > 4096) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretEncoder.encode(secret), {
      algorithms: ["HS256"],
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });

    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return null;
    }

    return { userId: payload.sub };
  } catch {
    return null;
  }
}
