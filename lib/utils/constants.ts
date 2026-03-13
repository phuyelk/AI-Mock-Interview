import type {
  DifficultyLevel,
  InterviewMode,
  QuestionCategory,
  RoleType,
} from "@/types/interview";

export const roleLabels: Record<RoleType, string> = {
  software_engineering: "Software Engineering",
  cybersecurity: "Cybersecurity",
  data_analytics: "Data / Analytics",
  behavioral: "Behavioral",
};

export const difficultyLabels: Record<DifficultyLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const categoryLabels: Record<QuestionCategory, string> = {
  technical: "Technical",
  behavioral: "Behavioral",
  system_design: "System Design",
  resume_based: "Resume-based",
};

export const interviewModeLabels: Record<InterviewMode, string> = {
  behavioral: "Behavioral Interview",
  technical: "Technical Interview",
  system_design: "System Design Interview",
  resume_drill: "Resume Drill",
  mixed: "Mixed Interview",
};

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const DEFAULT_QUESTION_COUNT = 8;
export const MAX_QUESTION_COUNT = 15;
