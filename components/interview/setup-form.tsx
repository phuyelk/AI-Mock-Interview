"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  categoryLabels,
  DEFAULT_QUESTION_COUNT,
  difficultyLabels,
  interviewModeLabels,
  roleLabels,
} from "@/lib/utils/constants";
import { sessionSetupSchema } from "@/lib/validations/interview";
import {
  difficultyLevels,
  interviewModes,
  questionCategories,
  roleTypes,
} from "@/types/interview";

type SetupValues = z.input<typeof sessionSetupSchema>;

const demoResume = `Alex Rivera
Software Engineer
Skills: TypeScript, React, Next.js, Node.js, PostgreSQL, AWS
Projects: Built a SaaS analytics dashboard used by 3,000+ weekly users.
Experience: Improved API latency by 35% by redesigning caching and query strategy.`;

const demoJobDescription = `We are hiring a Software Engineer to build scalable web applications using modern JavaScript frameworks.
Responsibilities include implementing backend APIs, collaborating with product and design, and owning features end-to-end.
Candidates should have experience with React, TypeScript, performance optimization, testing, and cloud deployment.`;

export function InterviewSetupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const didApplyQueryPreset = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const form = useForm<SetupValues>({
    resolver: zodResolver(sessionSetupSchema),
    defaultValues: {
      roleType: "software_engineering",
      difficulty: "intermediate",
      interviewMode: "mixed",
      resumeText: "",
      jobDescriptionText: "",
      questionCount: DEFAULT_QUESTION_COUNT,
      categories: ["technical", "behavioral"],
      timerEnabled: true,
      secondsPerQuestion: 180,
    },
  });

  const selectedCategories = form.watch("categories");
  const timerEnabled = form.watch("timerEnabled");
  const jobDescriptionText = form.watch("jobDescriptionText");
  const canUseDemo = useMemo(() => jobDescriptionText.trim().length < 10, [jobDescriptionText]);

  useEffect(() => {
    if (didApplyQueryPreset.current) {
      return;
    }
    didApplyQueryPreset.current = true;

    const mode = searchParams.get("mode");
    const difficulty = searchParams.get("difficulty");
    const role = searchParams.get("role");

    if (mode && interviewModes.includes(mode as SetupValues["interviewMode"])) {
      form.setValue("interviewMode", mode as SetupValues["interviewMode"]);
    }
    if (difficulty && difficultyLevels.includes(difficulty as SetupValues["difficulty"])) {
      form.setValue("difficulty", difficulty as SetupValues["difficulty"]);
    }
    if (role && roleTypes.includes(role as SetupValues["roleType"])) {
      form.setValue("roleType", role as SetupValues["roleType"]);
    }

    if (mode === "technical") {
      form.setValue("categories", ["technical", "system_design"], { shouldValidate: true });
    } else if (mode === "behavioral") {
      form.setValue("categories", ["behavioral", "resume_based"], { shouldValidate: true });
    } else if (mode === "system_design") {
      form.setValue("categories", ["system_design", "technical"], { shouldValidate: true });
      form.setValue("questionCount", 6);
    } else if (mode === "resume_drill") {
      form.setValue("categories", ["resume_based", "behavioral"], { shouldValidate: true });
      form.setValue("questionCount", 6);
    }
  }, [form, searchParams]);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsParsingResume(true);

    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/resume/parse", {
        method: "POST",
        body,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to parse file.");
      }
      form.setValue("resumeText", data.rawText, { shouldValidate: true });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Resume parsing failed.");
    } finally {
      setIsParsingResume(false);
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not start interview session.");
      }
      router.push(`/interview/session/${data.sessionId}`);
    } catch (error) {
      form.setError("root", {
        message: error instanceof Error ? error.message : "Unable to start interview.",
      });
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interview Setup</CardTitle>
        <CardDescription>Configure your personalized mock interview session.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <FieldSelect
              label="Interview type"
              value={form.watch("roleType")}
              onChange={(value) => form.setValue("roleType", value as SetupValues["roleType"])}
              options={roleTypes.map((type) => ({ value: type, label: roleLabels[type] }))}
            />
            <FieldSelect
              label="Difficulty"
              value={form.watch("difficulty")}
              onChange={(value) => form.setValue("difficulty", value as SetupValues["difficulty"])}
              options={difficultyLevels.map((level) => ({
                value: level,
                label: difficultyLabels[level],
              }))}
            />
          </div>

          <FieldSelect
            label="Interview mode"
            value={form.watch("interviewMode")}
            onChange={(value) => form.setValue("interviewMode", value as SetupValues["interviewMode"])}
            options={interviewModes.map((mode) => ({
              value: mode,
              label: interviewModeLabels[mode],
            }))}
          />

          <div>
            <Label>Question categories</Label>
            <div className="mt-2 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-2">
              {questionCategories.map((category) => {
                const checked = selectedCategories.includes(category);
                return (
                  <label
                    key={category}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 py-1 hover:border-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const current = form.getValues("categories");
                        if (event.target.checked) {
                          form.setValue("categories", [...current, category], {
                            shouldValidate: true,
                          });
                        } else {
                          form.setValue(
                            "categories",
                            current.filter((item) => item !== category),
                            { shouldValidate: true },
                          );
                        }
                      }}
                      className="size-4 rounded border-slate-300 text-blue-600"
                    />
                    <span className="text-sm text-slate-700">{categoryLabels[category]}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="questionCount">Number of questions</Label>
              <Input
                id="questionCount"
                type="number"
                min={3}
                max={15}
                {...form.register("questionCount", { valueAsNumber: true })}
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(event) => form.setValue("timerEnabled", event.target.checked)}
                />
                Enable per-question timer
              </label>
            </div>
            <div>
              <Label htmlFor="secondsPerQuestion">Seconds per question</Label>
              <Input
                id="secondsPerQuestion"
                type="number"
                min={30}
                max={900}
                disabled={!timerEnabled}
                {...form.register("secondsPerQuestion", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <Label>Resume upload (PDF or DOCX)</Label>
            <div
              onDrop={(event) => {
                event.preventDefault();
                void handleFiles(event.dataTransfer.files);
              }}
              onDragOver={(event) => event.preventDefault()}
              className="mt-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"
            >
              <Upload className="mx-auto mb-2 size-5 text-slate-500" />
              <p className="text-sm text-slate-600">Drag and drop your resume here, or upload manually.</p>
              <Input
                className="mt-3"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(event) => {
                  void handleFiles(event.target.files);
                }}
              />
              {isParsingResume && (
                <p className="mt-2 inline-flex items-center gap-2 text-sm text-blue-600">
                  <Loader2 className="size-4 animate-spin" />
                  Parsing resume...
                </p>
              )}
            </div>
            {uploadError && <p className="mt-2 text-sm text-red-600">{uploadError}</p>}
            <Textarea
              className="mt-3"
              rows={6}
              placeholder="Parsed resume text will appear here..."
              {...form.register("resumeText")}
            />
          </div>

          <div>
            <Label htmlFor="jobDescription">Job description</Label>
            <Textarea
              id="jobDescription"
              rows={8}
              placeholder="Paste the target job description..."
              {...form.register("jobDescriptionText")}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 text-sm font-medium text-slate-700">Smart presets</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <PresetButton
                label="Frontend SWE"
                onClick={() => {
                  form.reset({
                    ...form.getValues(),
                    roleType: "software_engineering",
                    interviewMode: "technical",
                    difficulty: "intermediate",
                    categories: ["technical", "system_design"],
                    questionCount: 7,
                  });
                }}
              />
              <PresetButton
                label="Security Analyst"
                onClick={() => {
                  form.reset({
                    ...form.getValues(),
                    roleType: "cybersecurity",
                    interviewMode: "mixed",
                    difficulty: "advanced",
                    categories: ["technical", "behavioral"],
                    questionCount: 8,
                  });
                }}
              />
              <PresetButton
                label="Data Analyst"
                onClick={() => {
                  form.reset({
                    ...form.getValues(),
                    roleType: "data_analytics",
                    interviewMode: "mixed",
                    difficulty: "intermediate",
                    categories: ["technical", "behavioral", "resume_based"],
                  });
                }}
              />
              <PresetButton
                label="Behavioral Sprint"
                onClick={() => {
                  form.reset({
                    ...form.getValues(),
                    roleType: "behavioral",
                    interviewMode: "behavioral",
                    difficulty: "intermediate",
                    categories: ["behavioral", "resume_based"],
                    questionCount: 5,
                  });
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                form.reset({
                  ...form.getValues(),
                  resumeText: demoResume,
                  jobDescriptionText: demoJobDescription,
                });
              }}
            >
              Use polished demo data
            </Button>
            <Button type="submit" disabled={isSubmitting || isParsingResume}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" /> Generating interview...
                </>
              ) : (
                "Start Interview"
              )}
            </Button>
            {canUseDemo && (
              <p className="text-sm text-slate-500">
                Tip: add a job description for higher quality tailored questions.
              </p>
            )}
          </div>

          {form.formState.errors.root && (
            <p className="text-sm text-red-600">{form.formState.errors.root.message}</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function PresetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
    >
      {label}
    </button>
  );
}
