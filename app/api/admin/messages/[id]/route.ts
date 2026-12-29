import { z } from "zod";
import { NextResponse } from "next/server";
import { apiError, rateLimitResponse, readJsonBody } from "@/app/lib/api";
import { authenticatedOwner, validOrigin } from "@/app/lib/admin";
import { markInboxMessageRead, readInboxMessage } from "@/app/lib/messages";
import { RevisionConflict } from "@/app/lib/storage";

const idSchema = z.string().uuid();
const readSchema = z.strictObject({ revision: z.string().min(1).max(200) });

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  if (!(await authenticatedOwner())) return apiError("Sign in to view messages.", 403);
  const limited = rateLimitResponse(request, "admin-message-detail", 60, 60 * 1000);
  if (limited) return limited;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("Message not found.", 404);
  try {
    const record = await readInboxMessage(id);
    if (!record) return apiError("Message not found.", 404);
    return NextResponse.json(record, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin message read failed", error);
    return apiError("Unable to load this message right now.", 503);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!validOrigin(request) || !(await authenticatedOwner())) {
    return apiError("Sign in to update this message.", 403);
  }
  const limited = rateLimitResponse(request, "admin-message-update", 30, 60 * 1000);
  if (limited) return limited;
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError("Send message updates as JSON.", 415);
  }
  const body = await readJsonBody(request, 2 * 1024);
  if (!body.ok) return apiError("Invalid or oversized request body.", body.status);
  const parsed = readSchema.safeParse(body.value);
  if (!parsed.success) return apiError("Invalid message update.", 400);
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("Message not found.", 404);

  try {
    const record = await markInboxMessageRead(id, parsed.data.revision);
    if (!record) return apiError("Message not found.", 404);
    return NextResponse.json(record, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof RevisionConflict) {
      return apiError("This message changed in another session. Reload it and try again.", 409);
    }
    console.error("Admin message update failed", error);
    return apiError("Unable to update this message right now.", 503);
  }
}
