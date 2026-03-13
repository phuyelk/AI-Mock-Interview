"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  FileText,
  GaugeCircle,
  LineChart,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/layout/brand-logo";
import { BRAND } from "@/lib/utils/brand";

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
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-white">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-160px] h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-blue-200/35 blur-3xl"
        />
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-24">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-2xl space-y-6"
          >
            <motion.div variants={item}>
              <Badge>AI Interview Intelligence Suite</Badge>
            </motion.div>
            <motion.div variants={item}>
              <BrandLogo />
            </motion.div>
            <motion.h1 variants={item} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Crack interviews with confidence, precision, and real-time coaching.
            </motion.h1>
            <motion.p variants={item} className="max-w-xl text-lg text-slate-600">
              {BRAND.name} helps job seekers and students run realistic mock interviews with resume-aware
              question generation, honest answer feedback, and a polished analytics dashboard.
            </motion.p>
            <motion.div variants={item} className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/interview/setup">
                  Start Mock Interview <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/dashboard">Open Analytics Dashboard</Link>
              </Button>
            </motion.div>
            <motion.div variants={item} className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="size-4 text-blue-600" /> Resume-aware prompts
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="size-4 text-blue-600" /> Per-answer AI review
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="size-4 text-blue-600" /> Performance trend tracking
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="w-full max-w-xl"
          >
            <Card className="overflow-hidden border-blue-100 shadow-[0_10px_40px_-15px_rgba(37,99,235,0.35)]">
              <CardHeader className="border-b border-slate-100 bg-slate-50/90">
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
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
                  Improvement insight: Your clarity score improved by +9 points over the last 3 sessions.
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
        <div className="grid gap-4 md:grid-cols-4">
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
          <FeatureCard
            icon={<GaugeCircle className="size-5 text-blue-600" />}
            title="Readiness scoring"
            description="Get a practical readiness snapshot with actionable improvement priorities."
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
                  No API key? {BRAND.shortName} automatically runs with polished sample data.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="border-blue-100 bg-gradient-to-br from-white to-blue-50">
          <CardContent className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-blue-700">Portfolio-grade product</p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight">
                Build interview confidence with data-driven practice loops.
              </h3>
            </div>
            <Button asChild size="lg">
              <Link href="/interview/setup">
                Launch your first session <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} {BRAND.name}</p>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="hover:text-blue-600">
            Dashboard
          </Link>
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
