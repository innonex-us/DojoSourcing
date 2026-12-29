import { NextResponse } from "next/server";
import { apiError, rateLimitResponse } from "@/app/lib/api";
import { authenticatedOwner } from "@/app/lib/admin";
import { listInboxMessages } from "@/app/lib/messages";

export async function GET(request: Request) {
  if (!(await authenticatedOwner())) return apiError("Sign in to view messages.", 403);
  const limited = rateLimitResponse(request, "admin-messages", 60, 60 * 1000);
  if (limited) return limited;

  try {
    const records = await listInboxMessages();
    const url = new URL(request.url);
    if (url.searchParams.get("count") === "1") {
      return NextResponse.json(
        { unreadCount: records.filter(({ message }) => message.unread).length },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      {
        messages: records.map(({ message }) => ({
          id: message.id,
          referenceId: message.referenceId,
          receivedAt: message.receivedAt,
          name: message.name,
          company: message.company,
          email: message.email,
          interests: message.interests,
          unread: message.unread,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Admin inbox read failed", error);
    return apiError("Unable to load messages right now.", 503);
  }
}
