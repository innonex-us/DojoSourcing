import { get } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { isAvatarType } from "@/app/lib/avatar";
import { avatarPrefix, readSession } from "../session";

const avatarPath = /^avatars\/[a-f0-9]{64}\/[a-f0-9-]{36}\.(jpeg|png|webp)$/;

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("pathname");
  if (!pathname || !avatarPath.test(pathname)) {
    return NextResponse.json({ error: "Invalid pathname" }, { status: 400 });
  }
  const session = readSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!pathname.startsWith(avatarPrefix(session))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const result = await get(pathname, { access: "private" });
    if (result?.statusCode !== 200) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const { contentType } = result.blob;
    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": isAvatarType(contentType) ? "inline" : "attachment",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Avatar storage unavailable" }, { status: 503 });
  }
}
