import { AppShell } from "@/components/layout/app-shell";
import { OverviewDashboard } from "@/components/dashboard/overview-dashboard";

export default function DashboardOverviewPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Advanced Dashboard</h1>
        <p className="text-slate-600">
          Monitor interview readiness, trends, consistency, and AI-generated action items.
        </p>
      </div>
      <OverviewDashboard />
    </AppShell>
  );
}
