import type {
  AnswerFeedback,
  InterviewSessionDetail,
  SessionSetupInput,
} from "@/types/interview";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { buildInterviewSummary } from "@/lib/scoring/interview";

type SessionWithRelations = Prisma.UserSessionGetPayload<{
  include: {
    questions: true;
    answers: true;
  };
}>;

export async function createInterviewSession(
  setup: SessionSetupInput,
  questions: {
    question: string;
    category: string;
    difficulty: string;
    intent: string;
  }[],
) {
  return prisma.userSession.create({
    data: {
      roleType: setup.roleType,
      difficulty: setup.difficulty,
      interviewMode: setup.interviewMode,
      resumeText: setup.resumeText || null,
      jobDescriptionText: setup.jobDescriptionText,
      timerEnabled: setup.timerEnabled,
      secondsPerQuestion: setup.secondsPerQuestion,
      questions: {
        create: questions.map((question, index) => ({
          questionText: question.question,
          category: question.category,
          difficulty: question.difficulty,
          intent: question.intent,
          orderIndex: index,
        })),
      },
    },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
      },
    },
  });
}

export async function saveAnswerFeedback(
  sessionId: string,
  questionId: string,
  answerText: string,
  feedback: AnswerFeedback,
  elapsedSec: number,
) {
  return prisma.interviewAnswer.upsert({
    where: {
      sessionId_questionId: {
        sessionId,
        questionId,
      },
    },
    create: {
      sessionId,
      questionId,
      answerText,
      score: feedback.score,
      strengths: feedback.strengths,
      weaknesses: feedback.weaknesses,
      suggestions: feedback.improvementSuggestions,
      sampleAnswer: feedback.sampleAnswer,
      clarityFeedback: feedback.clarityFeedback,
      technicalFeedback: feedback.technicalFeedback,
      communicationFeedback: feedback.communicationFeedback,
      elapsedSec,
    },
    update: {
      answerText,
      score: feedback.score,
      strengths: feedback.strengths,
      weaknesses: feedback.weaknesses,
      suggestions: feedback.improvementSuggestions,
      sampleAnswer: feedback.sampleAnswer,
      clarityFeedback: feedback.clarityFeedback,
      technicalFeedback: feedback.technicalFeedback,
      communicationFeedback: feedback.communicationFeedback,
      elapsedSec,
    },
  });
}

export async function finalizeSession(sessionId: string) {
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
      },
      answers: true,
    },
  });

  if (!session) {
    return null;
  }

  const answerMap = new Map(session.answers.map((answer) => [answer.questionId, answer]));
  const scored = session.questions
    .map((question) => {
      const answer = answerMap.get(question.id);
      if (!answer) return null;

      return {
        question: question.questionText,
        category: question.category,
        feedback: {
          score: answer.score,
          strengths: jsonArray(answer.strengths),
          weaknesses: jsonArray(answer.weaknesses),
          clarityFeedback: answer.clarityFeedback,
          technicalFeedback: answer.technicalFeedback,
          communicationFeedback: answer.communicationFeedback,
          improvementSuggestions: jsonArray(answer.suggestions),
          sampleAnswer: answer.sampleAnswer,
        },
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const summary = buildInterviewSummary(scored);

  const updated = await prisma.userSession.update({
    where: { id: sessionId },
    data: {
      completedAt: new Date(),
      status: "completed",
      overallScore: summary.overallScore,
      categoryScores: summary.categoryScores as unknown as Prisma.InputJsonValue,
      summary: summary.summary,
      improvementRoadmap: summary.improvementRoadmap as unknown as Prisma.InputJsonValue,
      strongestAnswers: summary.strongestAnswers as unknown as Prisma.InputJsonValue,
      weakestAnswers: summary.weakestAnswers as unknown as Prisma.InputJsonValue,
      recurringWeaknesses: summary.recurringWeaknesses as unknown as Prisma.InputJsonValue,
      totalDurationSec: session.answers.reduce((sum, answer) => sum + answer.elapsedSec, 0),
    },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
      },
      answers: true,
    },
  });

  return serializeSession(updated);
}

export async function getSessionById(sessionId: string): Promise<InterviewSessionDetail | null> {
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
      },
      answers: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!session) {
    return null;
  }

  return serializeSession(session);
}

export async function listSessions(role?: string) {
  const sessions = await prisma.userSession.findMany({
    where: role ? { roleType: role } : undefined,
    include: {
      _count: {
        select: {
          questions: true,
          answers: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return sessions.map((session) => ({
    id: session.id,
    createdAt: session.createdAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    roleType: session.roleType,
    difficulty: session.difficulty,
    interviewMode: session.interviewMode,
    status: session.status,
    overallScore: session.overallScore,
    totalQuestions: session._count.questions,
    answeredQuestions: session._count.answers,
  }));
}

function serializeSession(session: SessionWithRelations): InterviewSessionDetail {
  return {
    id: session.id,
    createdAt: session.createdAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    roleType: session.roleType as InterviewSessionDetail["roleType"],
    difficulty: session.difficulty as InterviewSessionDetail["difficulty"],
    interviewMode: session.interviewMode as InterviewSessionDetail["interviewMode"],
    resumeText: session.resumeText,
    jobDescriptionText: session.jobDescriptionText,
    status: session.status as InterviewSessionDetail["status"],
    timerEnabled: session.timerEnabled,
    secondsPerQuestion: session.secondsPerQuestion,
    totalDurationSec: session.totalDurationSec,
    overallScore: session.overallScore,
    categoryScores: session.categoryScores
      ? (session.categoryScores as unknown as InterviewSessionDetail["categoryScores"])
      : null,
    summary: session.summary,
    improvementRoadmap: session.improvementRoadmap
      ? (session.improvementRoadmap as unknown as string[])
      : null,
    strongestAnswers: session.strongestAnswers
      ? (session.strongestAnswers as unknown as string[])
      : null,
    weakestAnswers: session.weakestAnswers
      ? (session.weakestAnswers as unknown as string[])
      : null,
    recurringWeaknesses: session.recurringWeaknesses
      ? (session.recurringWeaknesses as unknown as string[])
      : null,
    questions: session.questions.map((question) => ({
      id: question.id,
      question: question.questionText,
      category: question.category as InterviewSessionDetail["questions"][number]["category"],
      difficulty: question.difficulty as InterviewSessionDetail["questions"][number]["difficulty"],
      intent: question.intent,
      orderIndex: question.orderIndex,
    })),
    answers: session.answers.map((answer) => ({
      id: answer.id,
      questionId: answer.questionId,
      answerText: answer.answerText,
      score: answer.score,
      strengths: jsonArray(answer.strengths),
      weaknesses: jsonArray(answer.weaknesses),
      suggestions: jsonArray(answer.suggestions),
      sampleAnswer: answer.sampleAnswer,
      clarityFeedback: answer.clarityFeedback,
      technicalFeedback: answer.technicalFeedback,
      communicationFeedback: answer.communicationFeedback,
      createdAt: answer.createdAt.toISOString(),
    })),
  };
}

function jsonArray(input: unknown): string[] {
  if (!Array.isArray(input)) {
    return [];
  }
  return input.map((item) => String(item));
}
