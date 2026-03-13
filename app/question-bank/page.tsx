import { AppShell } from "@/components/layout/app-shell";
import { QuestionBank } from "@/components/interview/question-bank";

export default function QuestionBankPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Question Bank</h1>
        <p className="text-slate-600">Explore curated technical, behavioral, system design, and resume-based prompts.</p>
      </div>
      <QuestionBank />
    </AppShell>
  );
}
