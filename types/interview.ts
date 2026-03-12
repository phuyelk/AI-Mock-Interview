export const roleTypes = [
  "software_engineering",
  "cybersecurity",
  "data_analytics",
  "behavioral",
] as const;

export const difficultyLevels = [
  "beginner",
  "intermediate",
  "advanced",
] as const;

export const questionCategories = [
  "technical",
  "behavioral",
  "system_design",
  "resume_based",
] as const;

export const interviewModes = [
  "behavioral",
  "technical",
  "system_design",
  "resume_drill",
  "mixed",
] as const;

export type RoleType = (typeof roleTypes)[number];
export type DifficultyLevel = (typeof difficultyLevels)[number];
export type QuestionCategory = (typeof questionCategories)[number];
export type InterviewMode = (typeof interviewModes)[number];

export type SessionStatus = "in_progress" | "completed";

export interface CategoryScores {
  communication: number;
  technicalDepth: number;
  clarity: number;
  confidence: number;
}

export interface SessionSetupInput {
  roleType: RoleType;
  difficulty: DifficultyLevel;
  interviewMode: InterviewMode;
  resumeText?: string;
  jobDescriptionText: string;
  questionCount: number;
  categories: QuestionCategory[];
  timerEnabled: boolean;
  secondsPerQuestion: number;
}

export interface GeneratedQuestion {
  question: string;
  category: QuestionCategory;
  difficulty: DifficultyLevel;
  intent: string;
}

export interface AnswerFeedback {
  score: number;
  strengths: string[];
  weaknesses: string[];
  clarityFeedback: string;
  technicalFeedback: string;
  communicationFeedback: string;
  improvementSuggestions: string[];
  sampleAnswer: string;
}

export interface InterviewSummary {
  overallScore: number;
  categoryScores: CategoryScores;
  strongestAnswers: string[];
  weakestAnswers: string[];
  recurringWeaknesses: string[];
  improvementRoadmap: string[];
  summary: string;
}

export interface SessionQuestion {
  id: string;
  orderIndex: number;
  question: string;
  category: QuestionCategory;
  difficulty: DifficultyLevel;
  intent: string;
}

export interface SessionAnswer {
  id: string;
  questionId: string;
  answerText: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  sampleAnswer: string;
  clarityFeedback: string;
  technicalFeedback: string;
  communicationFeedback: string;
  createdAt: string;
}

export interface InterviewSessionDetail {
  id: string;
  createdAt: string;
  completedAt?: string | null;
  roleType: RoleType;
  difficulty: DifficultyLevel;
  interviewMode: InterviewMode;
  jobDescriptionText: string;
  resumeText?: string | null;
  status: SessionStatus;
  timerEnabled: boolean;
  secondsPerQuestion: number;
  totalDurationSec?: number | null;
  overallScore?: number | null;
  categoryScores?: CategoryScores | null;
  summary?: string | null;
  improvementRoadmap?: string[] | null;
  strongestAnswers?: string[] | null;
  weakestAnswers?: string[] | null;
  recurringWeaknesses?: string[] | null;
  questions: SessionQuestion[];
  answers: SessionAnswer[];
}
