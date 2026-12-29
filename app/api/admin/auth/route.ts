import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { NextResponse } from "next/server";
import {
  adminOrigin, authenticatedOwner, clearToken, configured, getToken,
  readOwner, rpID, saveOwner, setToken, validOrigin,
} from "@/app/lib/admin";

function validCode(code: unknown) {
  const expected = process.env.ADMIN_SETUP_CODE;
  if (!expected || expected.length < 32 || typeof code !== "string") return false;
  const input = Buffer.from(code);
  const secret = Buffer.from(expected);
  return input.length === secret.length && timingSafeEqual(input, secret);
}

function denied() {
  return NextResponse.json({ error: "Access denied. Check your passkey or setup code." }, { status: 403 });
}

export async function POST(request: Request) {
  if (!configured) {
    return NextResponse.json({ error: "Admin access requires server configuration." }, { status: 503 });
  }
  if (!validOrigin(request)) return denied();
  const data = await request.json().catch(() => null);
  if (!data) return denied();

  if (data.action === "logout") {
    const owner = await authenticatedOwner();
    if (owner) await saveOwner({ ...owner.data, session: "" }, owner.revision);
    await clearToken();
    return NextResponse.json({ ok: true });
  }

  const owner = await readOwner();
  if (data.action === "options") {
    if (!owner && !validCode(data.code)) return denied();
    const options = owner
      ? await generateAuthenticationOptions({
          rpID,
          userVerification: "required",
          allowCredentials: [{ id: owner.data.id }],
        })
      : await generateRegistrationOptions({
          rpID,
          rpName: "Dojo Design & Sourcing",
          userName: "super-admin",
          userDisplayName: "Dojo Super Admin",
          attestationType: "none",
          authenticatorSelection: { userVerification: "required", residentKey: "preferred" },
        });
    await setToken({
      kind: owner ? "login" : "setup",
      value: options.challenge,
      revision: owner?.revision,
    });
    return NextResponse.json({ options }, { headers: { "Cache-Control": "no-store" } });
  }

  if (data.action !== "verify") return denied();
  const token = await getToken();
  if (!token?.value || token.kind !== (owner ? "login" : "setup") ||
      token.revision !== owner?.revision) return denied();
  await clearToken();
  const checks = {
    expectedChallenge: token.value,
    expectedOrigin: adminOrigin,
    expectedRPID: rpID,
    requireUserVerification: true,
  };
  const session = randomBytes(32).toString("hex");
  try {
    if (owner) {
      const verification = await verifyAuthenticationResponse({
        ...checks,
        response: data.response,
        credential: {
          ...owner.data,
          publicKey: Uint8Array.from(Buffer.from(owner.data.publicKey, "base64url")),
        },
      });
      if (!verification.verified) return denied();
      await saveOwner({
        ...owner.data, counter: verification.authenticationInfo.newCounter, session,
      }, owner.revision);
    } else {
      const verification = await verifyRegistrationResponse({ ...checks, response: data.response });
      if (!verification.verified) return denied();
      const { credential } = verification.registrationInfo;
      await saveOwner({
        id: credential.id, counter: credential.counter,
        publicKey: Buffer.from(credential.publicKey).toString("base64url"), session,
      }, "");
    }
    await setToken({ kind: "session", value: session });
    return NextResponse.json({ ok: true });
  } catch {
    return denied();
  }
}
