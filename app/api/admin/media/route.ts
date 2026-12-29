import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { authenticatedOwner, validOrigin } from "@/app/lib/admin";
import { isAvatarType, MAX_AVATAR_BYTES } from "@/app/lib/avatar";
import { writeRecord } from "@/app/lib/storage";

export async function POST(request: Request) {
  if (!validOrigin(request) || !(await authenticatedOwner())) {
    return NextResponse.json({ error: "Sign in to upload an image." }, { status: 403 });
  }
  if (!isAvatarType(request.headers.get("content-type") ?? "")) {
    return NextResponse.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > MAX_AVATAR_BYTES) {
    return NextResponse.json({ error: "Image exceeds 4.5 MB." }, { status: 413 });
  }
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_AVATAR_BYTES) {
    return NextResponse.json({ error: "Image exceeds 4.5 MB." }, { status: 413 });
  }
  let image: Buffer;
  try {
    const source = sharp(Buffer.from(bytes), { limitInputPixels: 24_000_000 });
    const metadata = await source.metadata();
    if (!["jpeg", "png", "webp"].includes(metadata.format)) throw new Error();
    image = await source.rotate().resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 92 }).toBuffer();
  } catch {
    return NextResponse.json({ error: "Choose a valid image smaller than 24 megapixels." }, { status: 415 });
  }
  const id = randomUUID();
  await writeRecord(`media/${id}.webp`, image);
  return NextResponse.json({ url: `/api/media/${id}` });
}
