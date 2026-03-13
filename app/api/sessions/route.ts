import { NextResponse } from "next/server";
import { listSessionsSchema } from "@/lib/validations/interview";
import { listSessions } from "@/lib/db/sessions";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = listSessionsSchema.safeParse({
      role: searchParams.get("role") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
    }

    const sessions = await listSessions(parsed.data.role);
    return NextResponse.json({ sessions });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to list sessions." },
      { status: 500 },
    );
  }
}
