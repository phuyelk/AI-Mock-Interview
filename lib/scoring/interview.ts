import type { AnswerFeedback, CategoryScores, InterviewSummary } from "@/types/interview";
import { clamp } from "@/lib/utils";

interface ScoredAnswer {
  question: string;
  category: string;
  feedback: AnswerFeedback;
}

export function computeCategoryScores(answers: ScoredAnswer[]): CategoryScores {
  if (!answers.length) {
    return {
      communication: 0,
      technicalDepth: 0,
      clarity: 0,
      confidence: 0,
    };
  }

  const communication =
    answers.reduce((acc, item) => acc + estimateCommunication(item.feedback), 0) /
    answers.length;
  const technicalDepth =
    answers.reduce((acc, item) => acc + estimateTechnical(item.feedback), 0) / answers.length;
  const clarity =
    answers.reduce((acc, item) => acc + estimateClarity(item.feedback), 0) / answers.length;
  const confidence =
    answers.reduce((acc, item) => acc + estimateConfidence(item.feedback), 0) / answers.length;

  return {
    communication: Math.round(communication),
    technicalDepth: Math.round(technicalDepth),
    clarity: Math.round(clarity),
    confidence: Math.round(confidence),
  };
}

export function buildInterviewSummary(answers: ScoredAnswer[]): InterviewSummary {
  const categoryScores = computeCategoryScores(answers);
  const overallScore = Math.round(
    answers.length
      ? answers.reduce((sum, item) => sum + item.feedback.score, 0) / answers.length
      : 0,
  );

  const sorted = [...answers].sort((a, b) => b.feedback.score - a.feedback.score);
  const strongestAnswers = sorted.slice(0, 2).map((item) => item.question);
  const weakestAnswers = sorted.slice(-2).map((item) => item.question);

  const recurringWeaknesses = extractRecurring(answers.flatMap((item) => item.feedback.weaknesses));
  const improvementRoadmap = [
    "Practice concise STAR-based responses for behavioral prompts.",
    "Quantify technical decisions and trade-offs with concrete metrics.",
    "Close each answer with a clear outcome and what you learned.",
  ];

  return {
    overallScore,
    categoryScores,
    strongestAnswers,
    weakestAnswers,
    recurringWeaknesses,
    improvementRoadmap,
    summary: `Overall performance is ${overallScore}/100. Communication scored ${categoryScores.communication}, technical depth ${categoryScores.technicalDepth}, clarity ${categoryScores.clarity}, and confidence ${categoryScores.confidence}.`,
  };
}

function estimateCommunication(feedback: AnswerFeedback): number {
  const penalty = feedback.communicationFeedback.toLowerCase().includes("unclear") ? 10 : 0;
  return clamp(feedback.score - penalty, 0, 100);
}

function estimateTechnical(feedback: AnswerFeedback): number {
  const boost = feedback.technicalFeedback.toLowerCase().includes("strong") ? 6 : 0;
  return clamp(feedback.score + boost, 0, 100);
}

function estimateClarity(feedback: AnswerFeedback): number {
  const boost = feedback.clarityFeedback.toLowerCase().includes("clear") ? 8 : 0;
  return clamp(feedback.score + boost, 0, 100);
}

function estimateConfidence(feedback: AnswerFeedback): number {
  const penalty = feedback.weaknesses.length > 2 ? 8 : 0;
  return clamp(feedback.score - penalty, 0, 100);
}

function extractRecurring(values: string[]): string[] {
  const normalized = values.map((v) => v.trim()).filter(Boolean);
  const counts = normalized.reduce<Record<string, number>>((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name]) => name);
}
