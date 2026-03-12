"use client";

import { useState } from "react";
import { MoonStar, Sun, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";

const envSnippet = `DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="your-api-key"
OPENAI_MODEL="gpt-4.1-mini"`;

export function SettingsPanel() {
  const { theme, toggleTheme } = useTheme();
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function resetDemoData() {
    setResetting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/reset-demo", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Reset failed.");
      setMessage("Demo data has been reset.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset demo data.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Toggle the product theme for your preferred workspace style.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="secondary" onClick={toggleTheme}>
            {theme === "light" ? (
              <>
                <MoonStar className="mr-2 size-4" /> Switch to dark mode
              </>
            ) : (
              <>
                <Sun className="mr-2 size-4" /> Switch to light mode
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export options</CardTitle>
          <CardDescription>
            Reports support JSON and PDF exports from the feedback dashboard view.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Open any session report from history and use the export controls in the top toolbar.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Environment variables</CardTitle>
          <CardDescription>Configure OpenAI and database settings locally.</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
            {envSnippet}
          </pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reset demo data</CardTitle>
          <CardDescription>Delete all generated sessions, questions, and answers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="secondary" onClick={() => void resetDemoData()} disabled={resetting}>
            <Trash2 className="mr-2 size-4" />
            {resetting ? "Resetting..." : "Reset Demo Data"}
          </Button>
          {message && <p className="text-sm text-slate-600">{message}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
