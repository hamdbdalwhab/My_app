import { NextResponse } from "next/server";

import { deleteSession, getCurrentUser } from "@/lib/auth/session";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const fingerprint = await getRequestFingerprint();

  await deleteSession();

  if (user) {
    await recordAudit({
      userId: user.id,
      action: "logout_succeeded",
      entityType: "user",
      entityId: user.id,
      ...fingerprint,
    });
  }

  return NextResponse.redirect(new URL("/", request.url), 303);
}
