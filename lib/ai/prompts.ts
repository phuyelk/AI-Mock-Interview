import type {
  DifficultyLevel,
  InterviewMode,
  QuestionCategory,
  RoleType,
} from "@/types/interview";

interface QuestionPromptInput {
  roleType: RoleType;
  difficulty: DifficultyLevel;
  interviewMode: InterviewMode;
  categories: QuestionCategory[];
  questionCount: number;
  resumeText?: string;
  jobDescriptionText: string;
}

export function buildQuestionGenerationPrompt(input: QuestionPromptInput): string {
  return `You are an experienced recruiter, hiring manager, and technical interviewer.
Generate realistic interview questions tailored for a candidate.

Constraints:
- roleType: ${input.roleType}
- difficulty: ${input.difficulty}
- interviewMode: ${input.interviewMode}
- categories: ${input.categories.join(", ")}
- questionCount: ${input.questionCount}
- jobDescription: """${input.jobDescriptionText}"""
- resumeText: """${input.resumeText || "No resume provided"}"""

Return JSON ONLY in this shape:
{
  "questions": [
    {
      "question": "string",
      "category": "technical | behavioral | system_design | resume_based",
      "difficulty": "beginner | intermediate | advanced",
      "intent": "what skill this question measures"
    }
  ]
}

Rules:
- Keep each question concise but specific.
- Questions must feel practical for real interviews.
- Include at least one resume_based question if resume text is provided.
- Do not include markdown or extra text.`;
}

interface EvaluationPromptInput {
  question: string;
  answer: string;
  category: QuestionCategory;
  difficulty: DifficultyLevel;
}

export function buildAnswerEvaluationPrompt(input: EvaluationPromptInput): string {
  return `You are an honest interview coach and technical reviewer.
Evaluate the candidate answer for the interview question below.

Question: """${input.question}"""
Category: ${input.category}
Difficulty: ${input.difficulty}
Candidate Answer: """${input.answer}"""

Return JSON ONLY with this exact shape:
{
  "score": 0-100,
  "strengths": ["string"],
  "weaknesses": ["string"],
  "clarityFeedback": "string",
  "technicalFeedback": "string",
  "communicationFeedback": "string",
  "improvementSuggestions": ["string"],
  "sampleAnswer": "string"
}

Scoring guidance:
- 90-100 exceptional
- 75-89 strong
- 60-74 acceptable but needs improvement
- below 60 weak

Do not include markdown or non-JSON text.`;
}
