import { connection } from "next/server";
import { llmsFull } from "../lib/llms";
import { publicContent } from "../lib/storage";

export async function GET() {
  await connection();
  try {
    const content = await publicContent();
    return new Response(llmsFull(content), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Company details could not be generated", error);
    return new Response("Company details are temporarily unavailable.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}
