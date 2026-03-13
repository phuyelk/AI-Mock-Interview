"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Flame,
  GaugeCircle,
  Loader2,
  Rocket,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SessionTrendChart } from "@/components/charts/session-trend-chart";
import { RoleDistributionChart } from "@/components/charts/role-distribution-chart";
import { ActivityChart } from "@/components/charts/activity-chart";
import { ReadinessRadarChart } from "@/components/charts/readiness-radar-chart";
import { roleLabels } from "@/lib/utils/constants";
import type { AnalyticsOverview } from "@/types/analytics";

const DEFAULT_GOAL = 4;

export function OverviewDashboard() {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weeklyGoal, setWeeklyGoal] = useState(DEFAULT_GOAL);

  useEffect(() => {
    const saved = window.localStorage.getItem("nh-weekly-goal");
    if (saved) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed) && parsed > 0) {
        setWeeklyGoal(parsed);
      }
    }
    void load();
  }, []);

  const completedThisWeek = useMemo(() => {
    if (!data) return 0;
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    return data.recentSessions.filter((session) => {
      if (session.status !== "completed") return false;
      const date = new Date(session.createdAt);
      return date >= start && date <= today;
    }).length;
  }, [data]);

  const goalProgress = Math.min(100, Math.round((completedThisWeek / weeklyGoal) * 100));

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analytics/overview");
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Failed to load analytics.");
      setData(json.overview as AnalyticsOverview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  function saveGoal(value: number) {
    const safe = Math.max(1, Math.min(value, 20));
    setWeeklyGoal(safe);
    window.localStorage.setItem("nh-weekly-goal", String(safe));
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-14 text-center text-slate-500">
          <Loader2 className="mx-auto mb-2 size-5 animate-spin text-blue-600" />
          Loading advanced analytics...
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="py-14 text-center text-red-600">{error ?? "No analytics data."}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <KpiCard label="Total Sessions" value={data.kpis.totalSessions} icon={<Rocket className="size-4" />} />
        <KpiCard
          label="Average Score"
          value={data.kpis.averageScore}
          icon={<GaugeCircle className="size-4" />}
        />
        <KpiCard label="Best Score" value={data.kpis.bestScore} icon={<ArrowUpRight className="size-4" />} />
        <KpiCard
          label="Completed Sessions"
          value={data.kpis.completedSessions}
          icon={<CheckCircle2 className="size-4" />}
        />
        <KpiCard
          label="Score Delta"
          value={`${data.kpis.improvementDelta >= 0 ? "+" : ""}${data.kpis.improvementDelta}`}
          icon={<ArrowUpRight className="size-4" />}
        />
        <KpiCard
          label="Current Streak"
          value={`${data.kpis.currentStreakDays} day${data.kpis.currentStreakDays === 1 ? "" : "s"}`}
          icon={<Flame className="size-4" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Score Trend</CardTitle>
            <CardDescription>Session-by-session performance over recent attempts.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.trend.length ? (
              <SessionTrendChart data={data.trend} />
            ) : (
              <p className="text-sm text-slate-500">Complete sessions to see your trend chart.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Goal</CardTitle>
            <CardDescription>Set how many sessions you want to complete each week.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={1}
                max={20}
                value={weeklyGoal}
                onChange={(event) => saveGoal(Number(event.target.value))}
              />
              <Badge variant="neutral">Target</Badge>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm text-slate-600">
                Completed this week:{" "}
                <span className="font-semibold text-slate-900">
                  {completedThisWeek}/{weeklyGoal}
                </span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${goalProgress}%` }} />
              </div>
            </div>
            <Button asChild className="w-full">
              <Link href="/interview/setup">Start a new session</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Role Distribution</CardTitle>
            <CardDescription>Where your recent practice time is focused.</CardDescription>
          </CardHeader>
          <CardContent>
            <RoleDistributionChart data={data.roleDistribution} />
            <div className="mt-4 flex flex-wrap gap-2">
              {data.roleDistribution.map((item) => (
                <Badge key={item.role} variant="neutral">
                  {roleLabels[item.role]}: {item.count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Readiness Radar</CardTitle>
            <CardDescription>Communication, technical, clarity, and confidence balance.</CardDescription>
          </CardHeader>
          <CardContent>
            <ReadinessRadarChart categoryAverages={data.categoryAverages} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Practice Activity (Last 14 Days)</CardTitle>
            <CardDescription>Track consistency and momentum.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityChart data={data.activity} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Recommendations</CardTitle>
            <CardDescription>Action plan based on your current performance.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700">
              {data.recommendations.length ? (
                data.recommendations.map((item, index) => <li key={`${index}-${item}`}>• {item}</li>)
              ) : (
                <li>• Continue regular practice to unlock deeper recommendations.</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New Quick Actions</CardTitle>
          <CardDescription>
            Faster workflows and practice modes to improve your interview readiness.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            title="Technical Sprint"
            subtitle="5-question technical drill"
            href="/interview/setup?mode=technical&difficulty=advanced"
          />
          <QuickAction
            title="Behavioral Polish"
            subtitle="STAR storytelling practice"
            href="/interview/setup?mode=behavioral&difficulty=intermediate"
          />
          <QuickAction
            title="System Design Deep Dive"
            subtitle="Architecture-focused round"
            href="/interview/setup?mode=system_design&difficulty=advanced"
          />
          <QuickAction
            title="Resume Drill"
            subtitle="Project and impact questions"
            href="/interview/setup?mode=resume_drill&difficulty=intermediate"
          />
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="py-5">
        <div className="mb-2 inline-flex rounded-lg bg-blue-50 p-2 text-blue-700">{icon}</div>
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  );
}

function QuickAction({ title, subtitle, href }: { title: string; subtitle: string; href: string }) {
  return (
    <Link href={href} className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/60">
      <div className="mb-2 inline-flex rounded-md bg-slate-100 p-2 text-slate-700">
        <Target className="size-4" />
      </div>
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </Link>
  );
}
