import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, rateLimitResponse, readJsonBody } from "@/app/lib/api";
import { authenticatedOwner, validOrigin } from "@/app/lib/admin";
import { publishContent, RevisionConflict } from "@/app/lib/storage";

const publishSchema = z.strictObject({
  content: z.record(z.string(), z.unknown()),
  revision: z.string().max(200),
});

export async function PUT(request: Request) {
  if (!validOrigin(request) || !(await authenticatedOwner())) {
    return apiError("Sign in to publish changes.", 403);
  }
  const limited = rateLimitResponse(request, "admin-content", 30, 60 * 1000);
  if (limited) return limited;
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError("Send content as JSON.", 415);
  }
  const body = await readJsonBody(request, 3 * 1024 * 1024);
  if (!body.ok) return apiError("Invalid or oversized request body.", body.status);
  const parsed = publishSchema.safeParse(body.value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return apiError(`${issue.path.join(" · ")}: ${issue.message}`, 400);
  }
  try {
    const revision = await publishContent(parsed.data.content, parsed.data.revision);
    return NextResponse.json({ revision }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof RevisionConflict) {
      return apiError("Someone else published changes. Reload to see the latest version.", 409);
    }
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return apiError(`${issue.path.join(" · ")}: ${issue.message}`, 400);
    }
    console.error("Content publish failed", error);
    return apiError("Unable to save changes right now.", 503);
  }
}
