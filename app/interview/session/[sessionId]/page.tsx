import { AppShell } from "@/components/layout/app-shell";
import { LiveSession } from "@/components/interview/live-session";

interface SessionPageProps {
  params: Promise<{ sessionId: string }>;
}

export default async function InterviewSessionPage({ params }: SessionPageProps) {
  const { sessionId } = await params;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Live Interview Session</h1>
        <p className="text-slate-600">Answer each question and receive immediate coaching feedback.</p>
      </div>
      <LiveSession sessionId={sessionId} />
    </AppShell>
  );
}
