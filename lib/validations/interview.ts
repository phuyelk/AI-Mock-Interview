import { z } from "zod";
import {
  difficultyLevels,
  interviewModes,
  questionCategories,
  roleTypes,
} from "@/types/interview";
import {
  DEFAULT_QUESTION_COUNT,
  MAX_QUESTION_COUNT,
} from "@/lib/utils/constants";

export const sessionSetupSchema = z.object({
  roleType: z.enum(roleTypes),
  difficulty: z.enum(difficultyLevels),
  interviewMode: z.enum(interviewModes),
  resumeText: z.string().max(25_000).optional().default(""),
  jobDescriptionText: z.string().min(20).max(20_000),
  questionCount: z.number().int().min(3).max(MAX_QUESTION_COUNT).default(DEFAULT_QUESTION_COUNT),
  categories: z.array(z.enum(questionCategories)).min(1),
  timerEnabled: z.boolean().default(true),
  secondsPerQuestion: z.number().int().min(30).max(900).default(180),
});

export const answerSubmissionSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answerText: z.string().min(10).max(8_000),
  elapsedSec: z.number().int().nonnegative().default(0),
});

export const finalizeSessionSchema = z.object({
  sessionId: z.string().min(1),
});

export const listSessionsSchema = z.object({
  role: z.enum(roleTypes).optional(),
});

export const generatedQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(10),
        category: z.enum(questionCategories),
        difficulty: z.enum(difficultyLevels),
        intent: z.string().min(10),
      }),
    )
    .min(1),
});

export const answerFeedbackSchema = z.object({
  score: z.number().min(0).max(100),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  clarityFeedback: z.string().default(""),
  technicalFeedback: z.string().default(""),
  communicationFeedback: z.string().default(""),
  improvementSuggestions: z.array(z.string()).default([]),
  sampleAnswer: z.string().default(""),
});
