import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";

type BodyResult =
  | { ok: true; bytes: Buffer }
  | { ok: false; status: 400 | 413 };

type JsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413 };

type RateWindow = { count: number; expiresAt: number };
const rateWindows = new Map<string, RateWindow>();
let checkedWindows = 0;

export function apiError(
  message: string,
  status: number,
  headers: Record<string, string> = {},
) {
  return NextResponse.json(
    { ok: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store", ...headers },
    },
  );
}

export async function readBoundedBody(
  request: Request,
  maxBytes: number,
): Promise<BodyResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) return { ok: false, status: 400 };
    if (Number(contentLength) > maxBytes) return { ok: false, status: 413 };
  }
  if (!request.body) return { ok: true, bytes: Buffer.alloc(0) };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
  return { ok: true, bytes: Buffer.concat(chunks, size) };
}

export async function readJsonBody(
  request: Request,
  maxBytes: number,
): Promise<JsonResult> {
  const body = await readBoundedBody(request, maxBytes);
  if (!body.ok) return body;
  try {
    return { ok: true, value: JSON.parse(body.bytes.toString("utf8")) };
  } catch {
    return { ok: false, status: 400 };
  }
}

export function rateLimitResponse(
  request: Request,
  scope: string,
  maximum: number,
  windowMs: number,
) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const address = forwarded && isIP(forwarded) ? forwarded : realIp && isIP(realIp) ? realIp : "unknown";
  const client = createHash("sha256").update(address).digest("hex");
  const key = `${scope}:${client}`;
  const now = Date.now();
  let window = rateWindows.get(key);

  if (!window || window.expiresAt <= now) {
    if (++checkedWindows % 256 === 0) {
      for (const [entry, value] of rateWindows) {
        if (value.expiresAt <= now) rateWindows.delete(entry);
      }
    }
    if (rateWindows.size >= 10_000) {
      const oldest = rateWindows.keys().next().value;
      if (oldest) rateWindows.delete(oldest);
    }
    window = { count: 0, expiresAt: now + windowMs };
    rateWindows.set(key, window);
  }

  if (window.count >= maximum) {
    const retryAfter = Math.max(1, Math.ceil((window.expiresAt - now) / 1000));
    return apiError("Too many requests. Please wait and try again.", 429, {
      "Retry-After": String(retryAfter),
    });
  }

  window.count += 1;
  return null;
}
