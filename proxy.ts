import { get } from "@vercel/global-config";
import { NextResponse } from "next/server";

export const config = { matcher: "/welcome" };

export async function proxy() {
  try {
    const greeting = await get("greeting");
    if (greeting === undefined) {
      return NextResponse.json({ error: "Greeting not found" }, { status: 404 });
    }
    return NextResponse.json(greeting);
  } catch {
    return NextResponse.json({ error: "Greeting unavailable" }, { status: 503 });
  }
}
