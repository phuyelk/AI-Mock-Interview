"use client";

import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Copy, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreBreakdownChart } from "@/components/charts/score-breakdown-chart";
import { StrengthWeaknessChart } from "@/components/charts/strength-weakness-chart";
import { categoryLabels, difficultyLabels, roleLabels } from "@/lib/utils/constants";
import { BRAND } from "@/lib/utils/brand";
import { formatDate } from "@/lib/utils";
import type { InterviewSessionDetail } from "@/types/interview";

export function FeedbackDashboard({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<InterviewSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  useEffect(() => {
    void fetchSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const strengthsCount = useMemo(
    () => session?.answers.reduce((sum, answer) => sum + answer.strengths.length, 0) ?? 0,
    [session],
  );
  const weaknessesCount = useMemo(
    () => session?.answers.reduce((sum, answer) => sum + answer.weaknesses.length, 0) ?? 0,
    [session],
  );

  async function fetchSession() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sessions/${sessionId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch report.");
      setSession(data.session as InterviewSessionDetail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load report.");
    } finally {
      setLoading(false);
    }
  }

  async function finalizeIfNeeded() {
    if (!session || session.status === "completed") return;
    setFinalizing(true);
    setError(null);
    try {
      const response = await fetch("/api/interview/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not finalize interview.");
      setSession(data.session as InterviewSessionDetail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Finalize failed.");
    } finally {
      setFinalizing(false);
    }
  }

  function exportJson() {
    if (!session) return;
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `interviewforge-session-${session.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    if (!session) return;
    const doc = new jsPDF();
    let y = 20;

    const lines = [
      `${BRAND.name} - Interview Report`,
      `Session: ${session.id}`,
      `Role: ${roleLabels[session.roleType]}`,
      `Difficulty: ${difficultyLabels[session.difficulty]}`,
      `Date: ${formatDate(session.createdAt)}`,
      `Overall Score: ${session.overallScore ?? 0}`,
      "",
      "Summary:",
      session.summary ?? "No summary available.",
      "",
      "Improvement Roadmap:",
      ...(session.improvementRoadmap ?? []),
    ];

    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, 170);
      doc.text(wrapped, 20, y);
      y += wrapped.length * 7;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`interviewforge-report-${session.id}.pdf`);
  }

  async function copySummary() {
    if (!session?.summary) return;
    await navigator.clipboard.writeText(session.summary);
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-slate-500">Loading report...</CardContent>
      </Card>
    );
  }

  if (error && !session) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-red-600">{error}</CardContent>
      </Card>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-xl">Interview Performance Report</CardTitle>
            <CardDescription>
              {roleLabels[session.roleType]} • {difficultyLabels[session.difficulty]} •{" "}
              {formatDate(session.createdAt)}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportJson}>
              <Download className="mr-2 size-4" />
              Export JSON
            </Button>
            <Button variant="secondary" onClick={exportPdf}>
              <Download className="mr-2 size-4" />
              Export PDF
            </Button>
            <Button variant="secondary" onClick={() => void copySummary()}>
              <Copy className="mr-2 size-4" />
              Copy Summary
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
              <p className="text-sm text-slate-500">Overall Interview Score</p>
              <p className="mt-2 text-4xl font-semibold text-blue-600">{session.overallScore ?? 0}</p>
            </div>
            {session.categoryScores && (
              <>
                <MetricCard label="Communication" value={session.categoryScores.communication} />
                <MetricCard label="Technical Depth" value={session.categoryScores.technicalDepth} />
                <MetricCard label="Clarity" value={session.categoryScores.clarity} />
                <MetricCard label="Confidence" value={session.categoryScores.confidence} />
              </>
            )}
          </div>

          {session.status !== "completed" && (
            <div className="mt-4 flex items-center gap-3">
              <Button onClick={() => void finalizeIfNeeded()} disabled={finalizing}>
                {finalizing ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Generating report...
                  </>
                ) : (
                  "Finalize Session"
                )}
              </Button>
              <p className="text-sm text-slate-500">
                Complete the report once all question answers are submitted.
              </p>
            </div>
          )}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </CardContent>
      </Card>

      {session.categoryScores && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Category Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreBreakdownChart scores={session.categoryScores} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Strength vs Weakness Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <StrengthWeaknessChart
                strengthsCount={Math.max(strengthsCount, 1)}
                weaknessesCount={Math.max(weaknessesCount, 1)}
              />
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Final Summary</CardTitle>
          <CardDescription>{session.summary || "Summary will appear after finalization."}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <ListBlock title="Strongest Answers" items={session.strongestAnswers ?? []} />
          <ListBlock title="Weakest Answers" items={session.weakestAnswers ?? []} />
          <ListBlock title="Recurring Weaknesses" items={session.recurringWeaknesses ?? []} />
          <div className="md:col-span-3">
            <p className="text-sm font-medium text-slate-700">Improvement Roadmap</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {(session.improvementRoadmap ?? []).map((item, index) => (
                <li key={`${index}-${item}`}>• {item}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {session.questions.map((question, index) => {
          const answer = session.answers.find((item) => item.questionId === question.id);
          return (
            <Card key={question.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{categoryLabels[question.category]}</Badge>
                  <Badge variant="neutral">Question {index + 1}</Badge>
                </div>
                <CardTitle className="text-base">{question.question}</CardTitle>
              </CardHeader>
              <CardContent>
                {answer ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-700">
                      <strong>Score:</strong> {answer.score}
                    </p>
                    <p className="text-sm text-slate-700">
                      <strong>Strengths:</strong> {answer.strengths.join(", ")}
                    </p>
                    <p className="text-sm text-slate-700">
                      <strong>Weaknesses:</strong> {answer.weaknesses.join(", ")}
                    </p>
                    <p className="text-sm text-slate-700">
                      <strong>Suggestions:</strong> {answer.suggestions.join(", ")}
                    </p>
                    <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                      <strong>Sample improved answer:</strong> {answer.sampleAnswer}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No answer submitted for this question yet.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <ul className="mt-2 space-y-1 text-sm text-slate-600">
        {items.length ? (
          items.map((item, index) => <li key={`${title}-${index}`}>• {item}</li>)
        ) : (
          <li>• Not enough data yet.</li>
        )}
      </ul>
    </div>
  );
}
