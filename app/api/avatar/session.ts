import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

const cookieName = "dojo-avatar-session";

export function readSession(request: NextRequest) {
  const session = request.cookies.get(cookieName)?.value;
  return session && /^[a-f0-9]{64}$/.test(session) ? session : null;
}

export function createSession() {
  return randomBytes(32).toString("hex");
}

export function setSession(response: NextResponse, session: string) {
  response.cookies.set(cookieName, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/avatar",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function avatarPrefix(session: string) {
  const owner = createHash("sha256").update(session).digest("hex");
  return `avatars/${owner}/`;
}
