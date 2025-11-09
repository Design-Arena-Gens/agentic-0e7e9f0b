import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { to, subject, html } = await req.json();
    if (!to || !subject || !html) {
      return NextResponse.json({ error: "Missing to/subject/html" }, { status: 400 });
    }
    const res = await sendEmail({ to, subject, html });
    return NextResponse.json({ ok: true, id: res.messageId });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to send email" }, { status: 400 });
  }
}
