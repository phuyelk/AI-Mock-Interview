"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SessionTrendChart } from "@/components/charts/session-trend-chart";
import { difficultyLabels, interviewModeLabels, roleLabels } from "@/lib/utils/constants";
import { formatDate } from "@/lib/utils";
import { roleTypes, type RoleType } from "@/types/interview";

interface SessionListItem {
  id: string;
  createdAt: string;
  completedAt: string | null;
  roleType: RoleType;
  difficulty: keyof typeof difficultyLabels;
  interviewMode: keyof typeof interviewModeLabels;
  status: "in_progress" | "completed";
  overallScore: number | null;
  totalQuestions: number;
  answeredQuestions: number;
}

export function SessionHistory() {
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [roleFilter, setRoleFilter] = useState<"" | RoleType>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  async function loadSessions() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sessions${roleFilter ? `?role=${roleFilter}` : ""}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load sessions.");
      setSessions(data.sessions as SessionListItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch sessions.");
    } finally {
      setLoading(false);
    }
  }

  const trendData = useMemo(
    () =>
      sessions
        .filter((session) => session.overallScore !== null)
        .slice(0, 8)
        .reverse()
        .map((session) => ({
          label: formatDate(session.createdAt),
          score: session.overallScore ?? 0,
        })),
    [sessions],
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Session History</CardTitle>
            <CardDescription>Track score improvement over time and revisit reports.</CardDescription>
          </div>
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as "" | RoleType)}
            className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="">All roles</option>
            {roleTypes.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </select>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Score Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {trendData.length ? (
            <SessionTrendChart data={trendData} />
          ) : (
            <p className="text-sm text-slate-500">Complete sessions to view your trend chart.</p>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="py-14 text-center text-slate-500">Loading sessions...</CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="py-14 text-center text-red-600">{error}</CardContent>
        </Card>
      ) : sessions.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 py-14 text-center text-slate-600">
            <p>No sessions yet. Start your first interview practice.</p>
            <Button asChild>
              <Link href="/interview/setup">Start Interview</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Card key={session.id}>
              <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{roleLabels[session.roleType]}</Badge>
                    <Badge variant="neutral">{difficultyLabels[session.difficulty]}</Badge>
                    <Badge variant="neutral">{interviewModeLabels[session.interviewMode]}</Badge>
                    <Badge variant={session.status === "completed" ? "success" : "neutral"}>
                      {session.status === "completed" ? "Completed" : "In progress"}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {formatDate(session.createdAt)} • {session.answeredQuestions}/{session.totalQuestions} answered
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-medium text-slate-700">
                    Score: <span className="text-blue-600">{session.overallScore ?? "--"}</span>
                  </p>
                  <Button asChild variant="secondary">
                    <Link href={`/dashboard/${session.id}`}>Open Report</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
