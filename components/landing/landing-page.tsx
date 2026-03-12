"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Brain, FileText, LineChart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const container = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.08, duration: 0.4 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-24">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-2xl space-y-6"
          >
            <motion.div variants={item}>
              <Badge>AI Interview Coaching Platform</Badge>
            </motion.div>
            <motion.h1 variants={item} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Practice real interviews. Get actionable feedback. Improve with every session.
            </motion.h1>
            <motion.p variants={item} className="max-w-xl text-lg text-slate-600">
              InterviewForge AI helps students and job seekers prepare with tailored mock interviews
              based on resume experience and target job descriptions.
            </motion.p>
            <motion.div variants={item} className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/interview/setup">
                  Start Mock Interview <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/history">View Session History</Link>
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="w-full max-w-xl"
          >
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-slate-100 bg-slate-50">
                <CardTitle className="text-base">Dashboard Preview</CardTitle>
                <CardDescription>Professional analytics for interview performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Overall Score</p>
                  <p className="mt-2 text-3xl font-semibold text-blue-600">84 / 100</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {["Communication", "Technical Depth", "Clarity", "Confidence"].map((label, index) => (
                    <div key={label} className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900">{78 + index * 3}%</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">Built for realistic interview prep</h2>
          <p className="mt-2 text-slate-600">
            Structured, feedback-rich sessions that mirror technical and behavioral interviews.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <FeatureCard
            icon={<Brain className="size-5 text-blue-600" />}
            title="AI-generated interview questions"
            description="Tailored by role, difficulty, interview mode, resume, and job description."
          />
          <FeatureCard
            icon={<Sparkles className="size-5 text-blue-600" />}
            title="Per-answer coaching feedback"
            description="Receive strengths, weaknesses, clarity notes, and stronger sample answers."
          />
          <FeatureCard
            icon={<LineChart className="size-5 text-blue-600" />}
            title="Performance trends over time"
            description="Track progress across sessions with clean visual analytics and reports."
          />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="size-5 text-blue-600" />
                  Resume-aware question generation
                </CardTitle>
                <CardDescription>
                  Upload PDF or DOCX resumes for personalized prompts around your projects and stack.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="size-5 text-blue-600" />
                  Demo mode ready
                </CardTitle>
                <CardDescription>
                  No API key? InterviewForge automatically runs with polished sample data.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} InterviewForge AI</p>
        <div className="flex items-center gap-4">
          <Link href="/interview/setup" className="hover:text-blue-600">
            Start Interview
          </Link>
          <Link href="/settings" className="hover:text-blue-600">
            Settings
          </Link>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}
