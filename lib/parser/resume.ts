import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { MAX_UPLOAD_BYTES } from "@/lib/utils/constants";
import { sanitizeText } from "@/lib/utils";

export interface ParsedResumeResult {
  rawText: string;
  structured: {
    name?: string;
    email?: string;
    phone?: string;
    education: string[];
    experience: string[];
    skills: string[];
    projects: string[];
  };
}

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export function validateResumeFile(file: File): void {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Unsupported file type. Please upload PDF or DOCX.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Limit is 4MB.");
  }
}

export async function parseResumeFile(file: File): Promise<ParsedResumeResult> {
  validateResumeFile(file);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let extracted = "";
  if (file.type === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    extracted = result.text ?? "";
    await parser.destroy();
  } else {
    const result = await mammoth.extractRawText({ buffer });
    extracted = result.value ?? "";
  }

  const rawText = sanitizeText(extracted, 40_000);
  return {
    rawText,
    structured: parseStructuredFields(rawText),
  };
}

function parseStructuredFields(text: string): ParsedResumeResult["structured"] {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const phone = text.match(/(\+?\d[\d()\-\s]{7,}\d)/)?.[0];
  const name = lines[0] && lines[0].length <= 80 ? lines[0] : undefined;

  return {
    name,
    email,
    phone,
    education: collectSection(text, "education"),
    experience: collectSection(text, "experience"),
    skills: collectSection(text, "skills"),
    projects: collectSection(text, "projects"),
  };
}

function collectSection(text: string, heading: string): string[] {
  const pattern = new RegExp(
    `${heading}\\s*[:\\n\\r]+([\\s\\S]{0,1200}?)(?:\\n\\s*[A-Z][A-Za-z ]{2,}:|$)`,
    "i",
  );
  const match = text.match(pattern)?.[1];
  if (!match) {
    return [];
  }

  return match
    .split(/\n|•|-/)
    .map((item) => item.trim())
    .filter((item) => item.length > 3)
    .slice(0, 10);
}
