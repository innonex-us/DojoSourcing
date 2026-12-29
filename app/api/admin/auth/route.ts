import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, rateLimitResponse, readJsonBody } from "@/app/lib/api";
import {
  adminOrigin, authenticatedOwner, clearToken, configured, getToken,
  readOwner, rpID, saveOwner, setToken, validOrigin,
} from "@/app/lib/admin";
import { RevisionConflict } from "@/app/lib/storage";

const authRequestSchema = z.strictObject({
  action: z.enum(["logout", "options", "verify"]),
  code: z.string().max(256).optional(),
  response: z.unknown().optional(),
});

const credentialResponse = z.object({
  id: z.string().min(1).max(4096),
  rawId: z.string().min(1).max(4096),
  type: z.literal("public-key"),
  authenticatorAttachment: z.enum(["platform", "cross-platform"]).nullish()
    .transform((value) => value ?? undefined),
  clientExtensionResults: z.record(z.string(), z.unknown()),
}).passthrough();

const authenticationResponseSchema = credentialResponse.extend({
  response: z.object({
    clientDataJSON: z.string().min(1).max(16_384),
    authenticatorData: z.string().min(1).max(16_384),
    signature: z.string().min(1).max(16_384),
    userHandle: z.string().max(4096).nullish().transform((value) => value ?? undefined),
  }).passthrough(),
});

const registrationResponseSchema = credentialResponse.extend({
  response: z.object({
    clientDataJSON: z.string().min(1).max(16_384),
    attestationObject: z.string().min(1).max(16_384),
    authenticatorData: z.string().max(16_384).optional(),
    transports: z.array(z.string().max(32)).max(8).optional(),
    publicKeyAlgorithm: z.number().int().optional(),
    publicKey: z.string().max(16_384).optional(),
  }).passthrough(),
});

function validCode(code: unknown) {
  const expected = process.env.ADMIN_SETUP_CODE;
  if (!expected || expected.length < 32 || typeof code !== "string") return false;
  const input = Buffer.from(code);
  const secret = Buffer.from(expected);
  return input.length === secret.length && timingSafeEqual(input, secret);
}

function denied() {
  return apiError("Access denied. Check your passkey or setup code.", 403);
}

export async function POST(request: Request) {
  if (!configured) {
    return apiError("Admin access requires server configuration.", 503);
  }
  if (!validOrigin(request)) return denied();
  const limited = rateLimitResponse(request, "admin-auth", 12, 5 * 60 * 1000);
  if (limited) return limited;
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError("Send sign-in details as JSON.", 415);
  }
  const body = await readJsonBody(request, 32 * 1024);
  if (!body.ok) return apiError("Invalid or oversized request body.", body.status);
  const parsed = authRequestSchema.safeParse(body.value);
  if (!parsed.success) return apiError("Invalid sign-in request.", 400);
  const data = parsed.data;

  try {
    if (data.action === "logout") {
      const owner = await authenticatedOwner();
      if (owner) await saveOwner({ ...owner.data, session: "" }, owner.revision);
      await clearToken();
      return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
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

    const token = await getToken();
    if (!token?.value || token.kind !== "login" && token.kind !== "setup" ||
        token.kind !== (owner ? "login" : "setup") || token.revision !== owner?.revision) {
      return denied();
    }
    if (!data.response) return denied();
    await clearToken();
    const checks = {
      expectedChallenge: token.value,
      expectedOrigin: adminOrigin,
      expectedRPID: rpID,
      requireUserVerification: true,
    };
    const session = randomBytes(32).toString("hex");
    if (owner) {
      const response = authenticationResponseSchema.safeParse(data.response);
      if (!response.success) return denied();
      let verification;
      try {
        verification = await verifyAuthenticationResponse({
          ...checks,
          response: response.data,
          credential: {
            ...owner.data,
            publicKey: Uint8Array.from(Buffer.from(owner.data.publicKey, "base64url")),
          },
        });
      } catch {
        return denied();
      }
      if (!verification.verified) return denied();
      await saveOwner({
        ...owner.data, counter: verification.authenticationInfo.newCounter, session,
      }, owner.revision);
    } else {
      const response = registrationResponseSchema.safeParse(data.response);
      if (!response.success) return denied();
      let verification;
      try {
        verification = await verifyRegistrationResponse({
          ...checks,
          response: response.data,
        });
      } catch {
        return denied();
      }
      if (!verification.verified) return denied();
      const { credential } = verification.registrationInfo;
      await saveOwner({
        id: credential.id, counter: credential.counter,
        publicKey: Buffer.from(credential.publicKey).toString("base64url"), session,
      }, "");
    }
    await setToken({ kind: "session", value: session });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof RevisionConflict) {
      return apiError("The admin session changed. Sign in again.", 409);
    }
    console.error("Admin authentication request failed", error);
    return apiError("Unable to complete sign-in right now.", 503);
  }
}
