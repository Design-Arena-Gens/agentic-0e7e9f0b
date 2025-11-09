import { NextResponse } from "next/server";
import { postToBluesky } from "@/lib/social";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text) return NextResponse.json({ error: "Missing text" }, { status: 400 });
    const out = await postToBluesky(text);
    return NextResponse.json(out);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to post" }, { status: 400 });
  }
}
