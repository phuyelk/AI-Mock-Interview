import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { evaluateInterviewAnswer } from "@/lib/ai/interview";
import { saveAnswerFeedback } from "@/lib/db/sessions";
import { sanitizeText } from "@/lib/utils";
import { answerSubmissionSchema } from "@/lib/validations/interview";
import type { DifficultyLevel, QuestionCategory } from "@/types/interview";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = answerSubmissionSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid answer payload.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { sessionId, questionId, elapsedSec } = parsed.data;
    const answerText = sanitizeText(parsed.data.answerText, 8_000);

    const [session, question] = await Promise.all([
      prisma.userSession.findUnique({
        where: { id: sessionId },
      }),
      prisma.interviewQuestion.findUnique({
        where: { id: questionId },
      }),
    ]);

    if (!session || !question || question.sessionId !== sessionId) {
      return NextResponse.json({ error: "Session or question not found." }, { status: 404 });
    }

    const feedback = await evaluateInterviewAnswer({
      question: question.questionText,
      answer: answerText,
      category: question.category as QuestionCategory,
      difficulty: question.difficulty as DifficultyLevel,
    });

    await saveAnswerFeedback(sessionId, questionId, answerText, feedback, elapsedSec);

    const [answeredCount, totalCount] = await Promise.all([
      prisma.interviewAnswer.count({ where: { sessionId } }),
      prisma.interviewQuestion.count({ where: { sessionId } }),
    ]);

    return NextResponse.json({
      feedback,
      progress: {
        answeredCount,
        totalCount,
        completed: answeredCount >= totalCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to evaluate answer." },
      { status: 500 },
    );
  }
}
