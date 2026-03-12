import { AppShell } from "@/components/layout/app-shell";
import { SettingsPanel } from "@/components/dashboard/settings-panel";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-slate-600">
          Manage theme preferences, environment setup, exports, and demo data controls.
        </p>
      </div>
      <SettingsPanel />
    </AppShell>
  );
}
