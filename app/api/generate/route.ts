import { NextResponse } from "next/server";
import { generateContent, GenerateInput } from "@/lib/agent";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerateInput.parse({
      prompt: body.prompt,
      tone: body.tone,
      product: body.product,
      links: body.links || []
    });
    const generated = await generateContent(parsed);
    return NextResponse.json({ generated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to generate" }, { status: 400 });
  }
}
