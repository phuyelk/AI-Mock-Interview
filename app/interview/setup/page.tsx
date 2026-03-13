import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { InterviewSetupForm } from "@/components/interview/setup-form";
import { Card, CardContent } from "@/components/ui/card";

export default function InterviewSetupPage() {
  return (
    <AppShell>
      <div className="mb-6 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Start a mock interview</h1>
        <p className="max-w-3xl text-slate-600">
          Configure role, difficulty, categories, resume context, and job description to generate a
          tailored interview session.
        </p>
      </div>
      <Suspense
        fallback={
          <Card>
            <CardContent className="py-12 text-center text-slate-500">Loading setup form...</CardContent>
          </Card>
        }
      >
        <InterviewSetupForm />
      </Suspense>
    </AppShell>
  );
}
