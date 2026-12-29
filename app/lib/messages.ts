import { randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import { listRecords, readRecord, writeRecord } from "./storage";

const messageSchema = z.strictObject({
  id: z.string().uuid(),
  referenceId: z.string().regex(/^DJ-\d{6}$/),
  receivedAt: z.string().datetime(),
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  interests: z.array(z.string().trim().min(1).max(80)).max(12),
  message: z.string().trim().min(1).max(5000),
  techPackName: z.string().trim().max(255),
  techPackSize: z.number().int().positive().max(20 * 1024 * 1024).nullable(),
  unread: z.boolean(),
});

export type InboxMessage = z.infer<typeof messageSchema>;
export type InboxRecord = { message: InboxMessage; revision: string };
const prefix = "admin/messages/";

export async function saveInboxMessage(
  input: Omit<InboxMessage, "id" | "referenceId" | "receivedAt" | "unread">,
) {
  const message: InboxMessage = {
    ...input,
    id: randomUUID(),
    referenceId: `DJ-${randomInt(100000, 1000000)}`,
    receivedAt: new Date().toISOString(),
    unread: true,
  };
  const validated = messageSchema.parse(message);
  const revision = await writeRecord(
    `${prefix}${validated.id}.json`,
    Buffer.from(JSON.stringify(validated)),
  );
  return { message: validated, revision };
}

export async function listInboxMessages(): Promise<InboxRecord[]> {
  const records = await listRecords(prefix);
  return records
    .map(({ bytes, revision }) => ({
      message: messageSchema.parse(JSON.parse(bytes.toString("utf8"))),
      revision,
    }))
    .sort((left, right) => right.message.receivedAt.localeCompare(left.message.receivedAt));
}

export async function readInboxMessage(id: string): Promise<InboxRecord | null> {
  const record = await readRecord(`${prefix}${id}.json`);
  if (!record) return null;
  return {
    message: messageSchema.parse(JSON.parse(record.bytes.toString("utf8"))),
    revision: record.revision,
  };
}

export async function markInboxMessageRead(id: string, revision: string) {
  const current = await readInboxMessage(id);
  if (!current) return null;
  if (!current.message.unread) return current;
  const message = { ...current.message, unread: false };
  const nextRevision = await writeRecord(
    `${prefix}${id}.json`,
    Buffer.from(JSON.stringify(message)),
    revision,
  );
  return { message, revision: nextRevision };
}
