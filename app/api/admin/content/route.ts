import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticatedOwner, validOrigin } from "@/app/lib/admin";
import { publishContent, RevisionConflict } from "@/app/lib/storage";

export async function PUT(request: Request) {
  if (!validOrigin(request) || !(await authenticatedOwner())) {
    return NextResponse.json({ error: "Sign in to publish changes." }, { status: 403 });
  }
  const data = await request.json().catch(() => null);
  if (!data || typeof data.revision !== "string") {
    return NextResponse.json({ error: "Invalid revision." }, { status: 400 });
  }
  try {
    const revision = await publishContent(data.content, data.revision);
    return NextResponse.json({ revision });
  } catch (error) {
    if (error instanceof RevisionConflict) {
      return NextResponse.json({ error: "Someone else published changes. Reload to see the latest version." }, { status: 409 });
    }
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return NextResponse.json({ error: `${issue.path.join(" · ")}: ${issue.message}` }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to save changes." }, { status: 503 });
  }
}
