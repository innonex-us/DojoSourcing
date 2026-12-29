import { z } from "zod";
import { NextResponse } from "next/server";

import { apiError, rateLimitResponse, readJsonBody } from "@/app/lib/api";
import { saveInboxMessage } from "@/app/lib/messages";

const quoteSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(160).optional(),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional(),
  interests: z.array(z.string().trim().min(1).max(80)).max(12).optional(),
  message: z.string().trim().min(1).max(5000),
  techPackName: z.string().trim().max(255).optional(),
  techPackSize: z.number().int().positive().max(20 * 1024 * 1024).optional(),
});

export async function POST(req: Request) {
  const limited = rateLimitResponse(req, "quote", 5, 10 * 60 * 1000);
  if (limited) return limited;
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError("Send quote details as JSON.", 415);
  }

  const body = await readJsonBody(req, 16 * 1024);
  if (!body.ok) return apiError("Invalid or oversized request body.", body.status);
  const parsed = quoteSchema.safeParse(body.value);
  if (!parsed.success) {
    return apiError("Please check your contact details and project description.", 400);
  }
  const quote = parsed.data;
  let saved;
  try {
    saved = await saveInboxMessage({
      name: quote.name,
      company: quote.company ?? "",
      email: quote.email,
      phone: quote.phone ?? "",
      interests: quote.interests ?? [],
      message: quote.message,
      techPackName: quote.techPackName ?? "",
      techPackSize: quote.techPackSize ?? null,
    });
  } catch (error) {
    console.error("Quote request storage failed", error);
    return apiError("Unable to receive your request right now. Please try again later.", 503);
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId: saved.message.referenceId,
      receivedAt: saved.message.receivedAt,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
