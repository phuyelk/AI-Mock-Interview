import { NextResponse } from "next/server";
import { createInterviewSession } from "@/lib/db/sessions";
import { generateInterviewQuestions } from "@/lib/ai/interview";
import { sanitizeText } from "@/lib/utils";
import { sessionSetupSchema } from "@/lib/validations/interview";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = sessionSetupSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid setup payload.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const payload = {
      ...parsed.data,
      resumeText: sanitizeText(parsed.data.resumeText || "", 35_000),
      jobDescriptionText: sanitizeText(parsed.data.jobDescriptionText, 20_000),
    };

    const questions = await generateInterviewQuestions(payload);
    const session = await createInterviewSession(payload, questions);

    return NextResponse.json({
      sessionId: session.id,
      status: session.status,
      questions: session.questions.map((q) => ({
        id: q.id,
        question: q.questionText,
        category: q.category,
        difficulty: q.difficulty,
        intent: q.intent,
        orderIndex: q.orderIndex,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to start session." },
      { status: 500 },
    );
  }
}
