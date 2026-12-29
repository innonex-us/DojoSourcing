import { randomUUID } from "node:crypto";
import { apiError, rateLimitResponse, readBoundedBody } from "@/app/lib/api";
import sharp from "sharp";
import { authenticatedOwner, validOrigin } from "@/app/lib/admin";
import { isAvatarType, MAX_AVATAR_BYTES } from "@/app/lib/avatar";
import { writeRecord } from "@/app/lib/storage";

export async function POST(request: Request) {
  if (!validOrigin(request) || !(await authenticatedOwner())) {
    return apiError("Sign in to upload an image.", 403);
  }
  const limited = rateLimitResponse(request, "admin-media", 30, 60 * 60 * 1000);
  if (limited) return limited;
  const contentType = request.headers.get("content-type")?.split(";")[0].trim() ?? "";
  if (!isAvatarType(contentType)) {
    return apiError("Use a JPEG, PNG or WebP image.", 415);
  }
  const bytes = await readBoundedBody(request, MAX_AVATAR_BYTES);
  if (!bytes.ok) {
    return apiError(
      bytes.status === 413 ? "Image exceeds 4.5 MB." : "The upload request is invalid.",
      bytes.status,
    );
  }
  let image: Buffer;
  try {
    const source = sharp(bytes.bytes, { limitInputPixels: 24_000_000 });
    const metadata = await source.metadata();
    if (!["jpeg", "png", "webp"].includes(metadata.format)) throw new Error();
    image = await source.rotate().resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 92 }).toBuffer();
  } catch {
    return apiError("Choose a valid image smaller than 24 megapixels.", 415);
  }
  const id = randomUUID();
  try {
    await writeRecord(`media/${id}.webp`, image);
    return Response.json(
      { url: `/api/media/${id}` },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Admin image upload failed", error);
    return apiError("Image storage is unavailable. Try again later.", 503);
  }
}
