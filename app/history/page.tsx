import { AppShell } from "@/components/layout/app-shell";
import { SessionHistory } from "@/components/dashboard/session-history";

export default function HistoryPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Session History</h1>
        <p className="text-slate-600">
          Explore previous interviews, compare outcomes, and track your score improvements.
        </p>
      </div>
      <SessionHistory />
    </AppShell>
  );
}
