import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, rateLimitResponse, readBoundedBody } from "@/app/lib/api";
import { isAvatarType, MAX_AVATAR_BYTES } from "@/app/lib/avatar";
import { avatarPrefix, createSession, readSession, setSession } from "../session";

function matchesImageType(bytes: Buffer, type: string) {
  if (type === "image/jpeg") {
    return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  }
  if (type === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  }
  return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

export async function POST(request: NextRequest) {
  const filename = request.nextUrl.searchParams.get("filename");
  const type = request.headers.get("content-type")?.split(";")[0].trim() ?? "";
  if (!filename?.trim() || filename.length > 255 || !request.body || /[\\/\x00-\x1f]/.test(filename)) {
    return apiError("Choose a valid file to upload.", 400);
  }
  if (!isAvatarType(type)) {
    return apiError("Choose a JPEG, PNG or WebP image.", 415);
  }

  const limited = rateLimitResponse(request, "avatar-upload", 10, 60 * 60 * 1000);
  if (limited) return limited;
  const body = await readBoundedBody(request, MAX_AVATAR_BYTES);
  if (!body.ok) {
    return apiError(
      body.status === 413 ? "The image must be 4.5 MB or smaller." : "The upload request is invalid.",
      body.status,
    );
  }
  const image = body.bytes;
  if (!matchesImageType(image, type)) {
    return apiError("The image does not match its file type.", 415);
  }

  const session = readSession(request) ?? createSession();
  const pathname = `${avatarPrefix(session)}${randomUUID()}.${type.slice(6)}`;
  try {
    const blob = await put(pathname, image, {
      access: "private",
      addRandomSuffix: false,
      contentType: type,
    });
    const response = NextResponse.json(
      { pathname: blob.pathname },
      { headers: { "Cache-Control": "no-store" } },
    );
    setSession(response, session);
    return response;
  } catch (error) {
    console.error("Avatar upload failed", error);
    return apiError("Avatar storage is unavailable. Try again later.", 503);
  }
}
