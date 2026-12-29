import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";
import { z } from "zod";
import { readRecord, writeRecord } from "./storage";

const key = "admin/owner.json";
const production = process.env.NODE_ENV === "production";
const origin = process.env.ADMIN_ORIGIN || (production ? "" : "http://localhost:3000");
export const adminOrigin = origin ? new URL(origin).origin : "";
export const rpID = origin ? new URL(origin).hostname : "";
const secret = process.env.ADMIN_SESSION_SECRET;
export const configured = Boolean(secret && secret.length >= 32 && adminOrigin &&
  (adminOrigin.startsWith("https://") || (!production && rpID === "localhost")));

const ownerSchema = z.strictObject({
  id: z.string(),
  publicKey: z.string(),
  counter: z.number().int().nonnegative(),
  session: z.string(),
});
type Owner = z.infer<typeof ownerSchema>;

export async function readOwner() {
  const record = await readRecord(key);
  if (!record) return null;
  return { data: ownerSchema.parse(JSON.parse(record.bytes.toString())), revision: record.revision };
}

export async function saveOwner(owner: Owner, revision: string) {
  await writeRecord(key, Buffer.from(JSON.stringify(owner)), revision);
}

const cookie = production ? "__Host-dojo-admin" : "dojo-admin";
const options = { httpOnly: true, secure: production, sameSite: "strict", path: "/" } as const;
type Token = { kind: "setup" | "login" | "session"; value: string; revision?: string };

export async function setToken(token: Token) {
  const ttl = token.kind === "session" ? 3600 : 120;
  const value = await sealData(token, { password: secret!, ttl });
  (await cookies()).set(cookie, value, { ...options, maxAge: ttl });
}

export async function getToken() {
  if (!configured) return null;
  const value = (await cookies()).get(cookie)?.value;
  if (!value) return null;
  return unsealData<Token>(value, { password: secret! });
}

export async function clearToken() {
  (await cookies()).set(cookie, "", { ...options, maxAge: 0 });
}

export async function authenticatedOwner() {
  const token = await getToken();
  if (token?.kind !== "session" || !token.value) return null;
  const owner = await readOwner();
  return owner?.data.session === token.value ? owner : null;
}

export function validOrigin(request: Request) {
  return configured && request.headers.get("origin") === adminOrigin;
}
