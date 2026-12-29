import { get } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, rateLimitResponse } from "@/app/lib/api";
import { isAvatarType } from "@/app/lib/avatar";
import { avatarPrefix, readSession } from "../session";

const avatarPath = /^avatars\/[a-f0-9]{64}\/[a-f0-9-]{36}\.(jpeg|png|webp)$/;

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("pathname");
  if (!pathname || !avatarPath.test(pathname)) {
    return apiError("Invalid pathname.", 400);
  }
  const session = readSession(request);
  if (!session) {
    return apiError("Upload session expired. Upload the image again.", 401);
  }
  if (!pathname.startsWith(avatarPrefix(session))) {
    return apiError("This image is not available in this browser session.", 403);
  }
  const limited = rateLimitResponse(request, "avatar-view", 60, 60 * 1000);
  if (limited) return limited;

  try {
    const result = await get(pathname, { access: "private" });
    if (result?.statusCode !== 200) {
      return apiError("Image not found.", 404);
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
  } catch (error) {
    console.error("Private avatar read failed", error);
    return apiError("Avatar storage is unavailable. Try again later.", 503);
  }
}
