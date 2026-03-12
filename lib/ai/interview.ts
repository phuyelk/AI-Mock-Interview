import type {
  AnswerFeedback,
  DifficultyLevel,
  GeneratedQuestion,
  QuestionCategory,
  RoleType,
  SessionSetupInput,
} from "@/types/interview";
import { sanitizeText } from "@/lib/utils";
import {
  answerFeedbackSchema,
  generatedQuestionsSchema,
} from "@/lib/validations/interview";
import { getOpenAIClient } from "@/lib/ai/openai";
import {
  buildAnswerEvaluationPrompt,
  buildQuestionGenerationPrompt,
} from "@/lib/ai/prompts";

interface EvaluateInput {
  question: string;
  answer: string;
  category: QuestionCategory;
  difficulty: DifficultyLevel;
}

export async function generateInterviewQuestions(
  payload: SessionSetupInput,
): Promise<GeneratedQuestion[]> {
  const openai = getOpenAIClient();

  if (!openai) {
    return generateDemoQuestions(payload);
  }

  const prompt = buildQuestionGenerationPrompt(payload);

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: prompt,
      temperature: 0.4,
      max_output_tokens: 2500,
    });

    const parsed = generatedQuestionsSchema.safeParse(parseModelJson(response.output_text));
    if (parsed.success) {
      return parsed.data.questions.slice(0, payload.questionCount);
    }
  } catch (error) {
    console.error("Question generation failed, using demo questions.", error);
  }

  return generateDemoQuestions(payload);
}

export async function evaluateInterviewAnswer(
  payload: EvaluateInput,
): Promise<AnswerFeedback> {
  const openai = getOpenAIClient();

  if (!openai) {
    return generateDemoFeedback(payload);
  }

  const prompt = buildAnswerEvaluationPrompt({
    ...payload,
    answer: sanitizeText(payload.answer, 8_000),
  });

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 2000,
    });

    const parsed = answerFeedbackSchema.safeParse(parseModelJson(response.output_text));
    if (parsed.success) {
      return parsed.data;
    }
  } catch (error) {
    console.error("Answer evaluation failed, using demo feedback.", error);
  }

  return generateDemoFeedback(payload);
}

function generateDemoQuestions(payload: SessionSetupInput): GeneratedQuestion[] {
  const roleContext = roleContextMap[payload.roleType];
  const categorySequence: QuestionCategory[] = payload.categories.length
    ? payload.categories
    : ["behavioral", "technical"];

  return Array.from({ length: payload.questionCount }).map((_, index) => {
    const category = categorySequence[index % categorySequence.length];
    const template = questionTemplates[category];

    return {
      question: template
        .replace("{role}", roleContext.role)
        .replace("{focus}", roleContext.focus[index % roleContext.focus.length]),
      category,
      difficulty: payload.difficulty,
      intent: `Assesses ${category.replace("_", " ")} competency for ${roleContext.role}.`,
    };
  });
}

function generateDemoFeedback(payload: EvaluateInput): AnswerFeedback {
  const lengthFactor = Math.min(payload.answer.length / 450, 1);
  const technicalBias = payload.category === "technical" || payload.category === "system_design" ? 8 : 0;
  const score = Math.max(48, Math.min(94, Math.round(58 + lengthFactor * 26 + technicalBias)));

  return {
    score,
    strengths: [
      "Shows relevant context and attempts to structure the response.",
      "Connects prior experience to the interview prompt.",
    ],
    weaknesses: [
      "Could include more measurable outcomes and trade-offs.",
      "Needs a crisper closing statement.",
    ],
    clarityFeedback:
      "Use a clear structure (Situation, Action, Result) and keep each section concise.",
    technicalFeedback:
      "Explain design choices, constraints, and failure handling with concrete examples.",
    communicationFeedback:
      "Speak with stronger ownership language and emphasize impact.",
    improvementSuggestions: [
      "Add one metric that proves impact.",
      "Describe alternatives you considered before selecting the final approach.",
      "End with a short takeaway that aligns with the role.",
    ],
    sampleAnswer:
      "In my previous role, I led a performance initiative where we profiled bottlenecks, introduced caching and query indexing, and reduced p95 latency by 42% in six weeks. I prioritized reliability by adding alerts and rollback playbooks, then documented trade-offs to align stakeholders. The result was a measurable UX gain and fewer support escalations.",
  };
}

const roleContextMap: Record<RoleType, { role: string; focus: string[] }> = {
  software_engineering: {
    role: "software engineer",
    focus: ["distributed systems", "testing strategy", "performance tuning", "incident response"],
  },
  cybersecurity: {
    role: "cybersecurity analyst",
    focus: ["threat modeling", "incident triage", "identity controls", "vulnerability management"],
  },
  data_analytics: {
    role: "data analyst",
    focus: ["data quality", "metric design", "experimentation", "dashboard storytelling"],
  },
  behavioral: {
    role: "cross-functional team contributor",
    focus: ["leadership", "conflict resolution", "feedback loops", "prioritization"],
  },
};

const questionTemplates: Record<QuestionCategory, string> = {
  technical:
    "Walk me through how you would design and implement a {focus} solution as a {role}.",
  behavioral:
    "Tell me about a time you handled a difficult stakeholder situation related to {focus}.",
  system_design:
    "Design a scalable architecture for a platform feature centered around {focus}. What trade-offs do you make?",
  resume_based:
    "Your resume mentions work on {focus}. What was your approach, and what would you improve now?",
};

function parseModelJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Model response did not contain JSON.");
    }
    return JSON.parse(match[0]);
  }
}
