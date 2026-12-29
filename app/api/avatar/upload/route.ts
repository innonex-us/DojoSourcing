import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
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
  const type = request.headers.get("content-type") ?? "";
  if (!filename?.trim() || !request.body || /[\\/\x00-\x1f]/.test(filename)) {
    return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  }
  if (!isAvatarType(type)) {
    return NextResponse.json({ error: "Choose a JPEG, PNG or WebP image." }, { status: 415 });
  }

  const tooLarge = () =>
    NextResponse.json({ error: "The image must be 4.5 MB or smaller." }, { status: 413 });
  if (Number(request.headers.get("content-length")) > MAX_AVATAR_BYTES) return tooLarge();

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_AVATAR_BYTES) {
      await reader.cancel();
      return tooLarge();
    }
    chunks.push(value);
  }

  const image = Buffer.concat(chunks, size);
  if (!matchesImageType(image, type)) {
    return NextResponse.json({ error: "The image does not match its file type." }, { status: 415 });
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
  } catch {
    return NextResponse.json({ error: "Avatar storage is unavailable. Try again later." }, { status: 503 });
  }
}
