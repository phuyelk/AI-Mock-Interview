import type { RoleType } from "@/types/interview";

export interface AnalyticsOverview {
  kpis: {
    totalSessions: number;
    completedSessions: number;
    averageScore: number;
    bestScore: number;
    improvementDelta: number;
    currentStreakDays: number;
  };
  trend: Array<{ label: string; score: number }>;
  roleDistribution: Array<{ role: RoleType; count: number }>;
  modeDistribution: Array<{ mode: string; count: number }>;
  categoryAverages: {
    communication: number;
    technicalDepth: number;
    clarity: number;
    confidence: number;
  };
  recentSessions: Array<{
    id: string;
    createdAt: string;
    roleType: string;
    status: string;
    overallScore: number | null;
  }>;
  recommendations: string[];
  activity: Array<{ date: string; count: number }>;
}
