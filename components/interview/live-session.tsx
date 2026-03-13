"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { categoryLabels, difficultyLabels } from "@/lib/utils/constants";
import type { AnswerFeedback, InterviewSessionDetail } from "@/types/interview";

interface LiveSessionProps {
  sessionId: string;
}

export function LiveSession({ sessionId }: LiveSessionProps) {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [feedbackByQuestion, setFeedbackByQuestion] = useState<Record<string, AnswerFeedback>>({});
  const [answerByQuestion, setAnswerByQuestion] = useState<Record<string, string>>({});

  useEffect(() => {
    void loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const currentQuestion = session?.questions[selectedIndex];
  const answeredCount = useMemo(() => Object.keys(feedbackByQuestion).length, [feedbackByQuestion]);
  const totalCount = session?.questions.length ?? 0;
  const progress = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0;

  const timer = useSessionTimer(
    Boolean(session?.timerEnabled),
    session?.secondsPerQuestion ?? 180,
    currentQuestion?.id ?? "",
  );

  useEffect(() => {
    if (!currentQuestion) return;
    setAnswerText(answerByQuestion[currentQuestion.id] ?? "");
  }, [answerByQuestion, currentQuestion]);

  async function loadSession() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sessions/${sessionId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load session.");

      const nextSession = data.session as InterviewSessionDetail;
      const feedbackEntries: Record<string, AnswerFeedback> = {};
      const answerEntries: Record<string, string> = {};

      nextSession.answers.forEach((answer) => {
        feedbackEntries[answer.questionId] = {
          score: answer.score,
          strengths: answer.strengths,
          weaknesses: answer.weaknesses,
          clarityFeedback: answer.clarityFeedback,
          technicalFeedback: answer.technicalFeedback,
          communicationFeedback: answer.communicationFeedback,
          improvementSuggestions: answer.suggestions,
          sampleAnswer: answer.sampleAnswer,
        };
        answerEntries[answer.questionId] = answer.answerText;
      });

      setSession(nextSession);
      setFeedbackByQuestion(feedbackEntries);
      setAnswerByQuestion(answerEntries);

      const firstUnansweredIndex = nextSession.questions.findIndex((q) => !feedbackEntries[q.id]);
      setSelectedIndex(firstUnansweredIndex >= 0 ? firstUnansweredIndex : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session.");
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer() {
    if (!currentQuestion || !answerText.trim()) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          answerText,
          elapsedSec: timer.elapsedSec,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit answer.");
      }

      const nextFeedback = {
        ...feedbackByQuestion,
        [currentQuestion.id]: data.feedback as AnswerFeedback,
      };

      setFeedbackByQuestion((prev) => ({
        ...prev,
        [currentQuestion.id]: data.feedback as AnswerFeedback,
      }));
      setAnswerByQuestion((prev) => ({
        ...prev,
        [currentQuestion.id]: answerText,
      }));

      const nextIndex = session?.questions.findIndex(
        (question, index) => index > selectedIndex && !nextFeedback[question.id],
      );

      if (typeof nextIndex === "number" && nextIndex >= 0) {
        setSelectedIndex(nextIndex);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Answer submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function completeInterview() {
    setFinalizing(true);
    setError(null);
    try {
      const response = await fetch("/api/interview/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to finalize interview.");
      }
      router.push(`/dashboard/${data.session.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to finalize interview.");
    } finally {
      setFinalizing(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-slate-500">Loading interview session...</CardContent>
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

  if (!session || !currentQuestion) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-slate-500">Session not found.</CardContent>
      </Card>
    );
  }

  const currentFeedback = feedbackByQuestion[currentQuestion.id];
  const allAnswered = answeredCount >= totalCount;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Session Progress</CardTitle>
          <CardDescription>
            {answeredCount} of {totalCount} answered
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} />
          <ul className="space-y-2">
            {session.questions.map((question, index) => {
              const answered = Boolean(feedbackByQuestion[question.id]);
              return (
                <li key={question.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                      selectedIndex === index
                        ? "border-blue-200 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="line-clamp-1">Q{index + 1}</span>
                    {answered ? (
                      <CheckCircle2 className="size-4 text-emerald-600" />
                    ) : (
                      <span className="text-xs text-slate-500">Pending</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {allAnswered && (
            <Button onClick={completeInterview} className="w-full" disabled={finalizing}>
              {finalizing ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Finalizing report...
                </>
              ) : (
                "Generate Final Report"
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{categoryLabels[currentQuestion.category]}</Badge>
              <Badge variant="neutral">{difficultyLabels[currentQuestion.difficulty]}</Badge>
            </div>
            <CardTitle className="mt-1 text-xl">Question {selectedIndex + 1}</CardTitle>
            <CardDescription>{currentQuestion.intent}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="rounded-xl bg-slate-50 p-4 text-slate-800">{currentQuestion.question}</p>

            {session.timerEnabled && (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                <Clock3 className="size-4 text-blue-600" />
                <span>
                  Remaining: {Math.floor(timer.remainingSec / 60)}m {timer.remainingSec % 60}s
                </span>
              </div>
            )}

            <Textarea
              rows={8}
              value={answerText}
              onChange={(event) => setAnswerText(event.target.value)}
              placeholder="Type your answer..."
            />

            <div className="flex gap-3">
              <Button onClick={submitAnswer} disabled={submitting || answerText.trim().length < 10}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  "Submit Answer"
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  if (selectedIndex < totalCount - 1) {
                    setSelectedIndex((prev) => prev + 1);
                  }
                }}
              >
                Next Question
              </Button>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
          </CardContent>
        </Card>

        {currentFeedback && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Feedback</CardTitle>
              <CardDescription>Score: {currentFeedback.score} / 100</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FeedbackList title="Strengths" items={currentFeedback.strengths} />
              <FeedbackList title="Weaknesses" items={currentFeedback.weaknesses} />
              <FeedbackList title="Improvement Suggestions" items={currentFeedback.improvementSuggestions} />
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <strong>Clarity:</strong> {currentFeedback.clarityFeedback}
                </p>
                <p>
                  <strong>Technical:</strong> {currentFeedback.technicalFeedback}
                </p>
                <p>
                  <strong>Communication:</strong> {currentFeedback.communicationFeedback}
                </p>
              </div>
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-1 text-sm font-medium text-slate-700">Sample stronger answer</p>
                <p className="text-sm text-slate-700">{currentFeedback.sampleAnswer}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function FeedbackList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">{title}</p>
      <ul className="space-y-1 text-sm text-slate-600">
        {items.length ? (
          items.map((item, index) => <li key={`${title}-${index}`}>• {item}</li>)
        ) : (
          <li>• Not available</li>
        )}
      </ul>
    </div>
  );
}
