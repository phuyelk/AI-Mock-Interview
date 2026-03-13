import { AppShell } from "@/components/layout/app-shell";
import { FeedbackDashboard } from "@/components/dashboard/feedback-dashboard";

interface DashboardPageProps {
  params: Promise<{ sessionId: string }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { sessionId } = await params;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Feedback Dashboard</h1>
        <p className="text-slate-600">Review detailed AI feedback, analytics, and your improvement roadmap.</p>
      </div>
      <FeedbackDashboard sessionId={sessionId} />
    </AppShell>
  );
}
