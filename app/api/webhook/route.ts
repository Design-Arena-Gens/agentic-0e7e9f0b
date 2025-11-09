import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { url, payload } = await req.json();
    if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {})
    });
    const text = await res.text();
    return NextResponse.json({ status: res.status, body: text.slice(0, 1000) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to call webhook" }, { status: 400 });
  }
}
