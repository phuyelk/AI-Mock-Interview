import { prisma } from "@/lib/db/prisma";
import type { AnalyticsOverview } from "@/types/analytics";

type CategoryLike = {
  communication: number;
  technicalDepth: number;
  clarity: number;
  confidence: number;
};

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  const sessions = await prisma.userSession.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      roleType: true,
      interviewMode: true,
      status: true,
      overallScore: true,
      categoryScores: true,
    },
  });

  const completed = sessions.filter((session) => session.status === "completed");
  const completedWithScore = completed.filter((session) => typeof session.overallScore === "number");

  const averageScore = round(
    completedWithScore.length
      ? completedWithScore.reduce((sum, session) => sum + (session.overallScore ?? 0), 0) /
          completedWithScore.length
      : 0,
  );
  const bestScore = completedWithScore.length
    ? Math.max(...completedWithScore.map((session) => session.overallScore ?? 0))
    : 0;

  const trend = completedWithScore
    .slice(0, 8)
    .reverse()
    .map((session) => ({
      label: formatDateLabel(session.createdAt),
      score: session.overallScore ?? 0,
    }));

  const improvementDelta = trend.length > 1 ? trend[trend.length - 1].score - trend[0].score : 0;

  const roleDistribution = Object.entries(
    sessions.reduce<Record<string, number>>((acc, session) => {
      acc[session.roleType] = (acc[session.roleType] || 0) + 1;
      return acc;
    }, {}),
  ).map(([role, count]) => ({ role: role as AnalyticsOverview["roleDistribution"][number]["role"], count }));

  const modeDistribution = Object.entries(
    sessions.reduce<Record<string, number>>((acc, session) => {
      acc[session.interviewMode] = (acc[session.interviewMode] || 0) + 1;
      return acc;
    }, {}),
  ).map(([mode, count]) => ({ mode, count }));

  const parsedCategories = completed
    .map((session) => parseCategoryScores(session.categoryScores))
    .filter((scores): scores is CategoryLike => scores !== null);

  const categoryAverages = parsedCategories.length
    ? {
        communication: round(avg(parsedCategories.map((scores) => scores.communication))),
        technicalDepth: round(avg(parsedCategories.map((scores) => scores.technicalDepth))),
        clarity: round(avg(parsedCategories.map((scores) => scores.clarity))),
        confidence: round(avg(parsedCategories.map((scores) => scores.confidence))),
      }
    : {
        communication: 0,
        technicalDepth: 0,
        clarity: 0,
        confidence: 0,
      };

  const recommendations = buildRecommendations({
    completionRate: sessions.length ? completed.length / sessions.length : 0,
    categoryAverages,
    improvementDelta,
  });

  const activity = buildActivityMap(sessions.map((session) => session.createdAt));

  return {
    kpis: {
      totalSessions: sessions.length,
      completedSessions: completed.length,
      averageScore,
      bestScore,
      improvementDelta,
      currentStreakDays: calculateStreak(completed.map((session) => session.createdAt)),
    },
    trend,
    roleDistribution,
    modeDistribution,
    categoryAverages,
    recentSessions: sessions.slice(0, 8).map((session) => ({
      id: session.id,
      createdAt: session.createdAt.toISOString(),
      roleType: session.roleType,
      status: session.status,
      overallScore: session.overallScore,
    })),
    recommendations,
    activity,
  };
}

function parseCategoryScores(input: unknown): CategoryLike | null {
  if (!input || typeof input !== "object") {
    return null;
  }
  const value = input as Record<string, unknown>;
  if (
    typeof value.communication !== "number" ||
    typeof value.technicalDepth !== "number" ||
    typeof value.clarity !== "number" ||
    typeof value.confidence !== "number"
  ) {
    return null;
  }
  return {
    communication: value.communication,
    technicalDepth: value.technicalDepth,
    clarity: value.clarity,
    confidence: value.confidence,
  };
}

function buildRecommendations(input: {
  completionRate: number;
  categoryAverages: CategoryLike;
  improvementDelta: number;
}): string[] {
  const recommendations: string[] = [];

  if (input.completionRate < 0.7) {
    recommendations.push("Finish all interview sessions to get more reliable performance trends.");
  }
  if (input.categoryAverages.technicalDepth < 75) {
    recommendations.push("Run more technical and system-design sessions focused on architecture trade-offs.");
  }
  if (input.categoryAverages.communication < 78) {
    recommendations.push("Use concise STAR formatting to improve communication signal in behavioral answers.");
  }
  if (input.categoryAverages.clarity < 78) {
    recommendations.push("Practice shorter, structured responses with explicit outcomes and metrics.");
  }
  if (input.improvementDelta <= 0) {
    recommendations.push("Add 15-minute daily drills to maintain momentum and raise your next-session score.");
  }

  return recommendations.slice(0, 4);
}

function buildActivityMap(dates: Date[]): Array<{ date: string; count: number }> {
  const map = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);
    map.set(date.toISOString().slice(0, 10), 0);
  }

  dates.forEach((date) => {
    const key = toDateOnly(date);
    if (map.has(key)) {
      map.set(key, (map.get(key) ?? 0) + 1);
    }
  });

  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
}

function calculateStreak(completedDates: Date[]): number {
  if (!completedDates.length) {
    return 0;
  }
  const uniqueDays = new Set(completedDates.map(toDateOnly));
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (uniqueDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function formatDateLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

function toDateOnly(date: Date): string {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.toISOString().slice(0, 10);
}

function avg(values: number[]): number {
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
}

function round(value: number): number {
  return Math.round(value);
}
