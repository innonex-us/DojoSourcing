import { get, list, put, BlobPreconditionFailedError } from "@vercel/blob";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { contentSchema, defaultContent } from "./content";

const local = process.env.NODE_ENV === "development";
const root = process.env.DOJO_DATA_DIR || join(process.cwd(), ".dojo-data");
const contentKey = "admin/content.json";
export class RevisionConflict extends Error {}

export async function readRecord(key: string) {
  if (local) {
    try {
      const bytes = await readFile(join(root, key));
      return { bytes, revision: createHash("sha256").update(bytes).digest("hex") };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }
  const result = await get(key, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return {
    bytes: Buffer.from(await new Response(result.stream).arrayBuffer()),
    revision: result.blob.etag,
  };
}

export async function writeRecord(key: string, bytes: Buffer, revision = "") {
  if (local) {
    const path = join(root, key);
    const temp = path + "." + randomUUID();
    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    try {
      await writeFile(path + ".lock", "", { flag: "wx", mode: 0o600 });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new RevisionConflict();
      throw error;
    }
    try {
      const current = await readRecord(key);
      if ((current?.revision ?? "") !== revision) throw new RevisionConflict();
      await writeFile(temp, bytes, { mode: 0o600 });
      await rename(temp, path);
      return createHash("sha256").update(bytes).digest("hex");
    } finally {
      await unlink(path + ".lock");
    }
  }
  try {
    const result = await put(key, bytes, {
      access: "private",
      contentType: key.endsWith(".json") ? "application/json" : "image/webp",
      addRandomSuffix: false,
      allowOverwrite: Boolean(revision),
      ifMatch: revision || undefined,
    });
    return result.etag;
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) throw new RevisionConflict();
    throw error;
  }
}

export async function listRecords(prefix: string) {
  if (local) {
    try {
      const entries = await readdir(join(root, prefix), { withFileTypes: true });
      return Promise.all(
        entries
          .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
          .map(async (entry) => {
            const key = `${prefix}${entry.name}`;
            const record = await readRecord(key);
            return record ? { key, ...record } : null;
          }),
      ).then((records) => records.filter((record) => record !== null));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  const records: { key: string; bytes: Buffer; revision: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    for (const blob of page.blobs) {
      const record = await readRecord(blob.pathname);
      if (record) records.push({ key: blob.pathname, ...record });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return records;
}

export async function readContent() {
  const record = await readRecord(contentKey);
  if (!record) return { content: defaultContent, revision: "" };
  return {
    content: contentSchema.parse(JSON.parse(record.bytes.toString())),
    revision: record.revision,
  };
}

export async function publicContent() {
  const { content } = await readContent();
  return { ...content, projects: content.projects.filter((item) => item.published) };
}

export async function publishContent(content: unknown, revision: string) {
  const validated = contentSchema.parse(content);
  return writeRecord(contentKey, Buffer.from(JSON.stringify(validated)), revision);
}
