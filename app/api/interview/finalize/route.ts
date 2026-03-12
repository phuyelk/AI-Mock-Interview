import { NextResponse } from "next/server";
import { finalizeSession } from "@/lib/db/sessions";
import { finalizeSessionSchema } from "@/lib/validations/interview";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = finalizeSessionSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid finalize payload.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const result = await finalizeSession(parsed.data.sessionId);
    if (!result) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }

    return NextResponse.json({ session: result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to finalize session." },
      { status: 500 },
    );
  }
}
