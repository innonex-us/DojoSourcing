import { connection } from "next/server";
import { llmsFull } from "../lib/llms";
import { publicContent } from "../lib/storage";

export async function GET() {
  await connection();
  const content = await publicContent();
  return new Response(llmsFull(content), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
