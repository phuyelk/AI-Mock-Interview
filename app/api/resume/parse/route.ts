import { NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parser/resume";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const parsed = await parseResumeFile(file);

    return NextResponse.json({
      rawText: parsed.rawText,
      structured: parsed.structured,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to parse resume." },
      { status: 400 },
    );
  }
}
