"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BANK = [
  { category: "technical", difficulty: "intermediate", question: "How would you design cache invalidation for a high-traffic API?" },
  { category: "system_design", difficulty: "advanced", question: "Design a scalable notification system with retries and dead-letter handling." },
  { category: "behavioral", difficulty: "beginner", question: "Tell me about a time you received difficult feedback and what you changed." },
  { category: "resume_based", difficulty: "intermediate", question: "Which project on your resume best reflects ownership and why?" },
  { category: "technical", difficulty: "advanced", question: "Explain consistency trade-offs when choosing SQL vs NoSQL for analytics workloads." },
  { category: "behavioral", difficulty: "intermediate", question: "Describe how you resolved disagreement with a product manager on scope." },
  { category: "system_design", difficulty: "intermediate", question: "How would you architect multi-tenant role-based permissions?" },
  { category: "resume_based", difficulty: "advanced", question: "Walk through the hardest production incident from your past role." },
];

export function QuestionBank() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "technical" | "behavioral" | "system_design" | "resume_based">("all");

  const list = useMemo(
    () =>
      BANK.filter((item) => (filter === "all" ? true : item.category === filter)).filter((item) =>
        item.question.toLowerCase().includes(query.toLowerCase()),
      ),
    [filter, query],
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interview Question Bank</CardTitle>
          <CardDescription>Browse curated prompts and use them for focused drill sessions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input
                className="pl-9"
                placeholder="Search question bank..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as typeof filter)}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="all">All categories</option>
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="system_design">System Design</option>
              <option value="resume_based">Resume-based</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {list.map((item, index) => (
          <Card key={`${item.question}-${index}`}>
            <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge>{item.category.replace("_", " ")}</Badge>
                  <Badge variant="neutral">{item.difficulty}</Badge>
                </div>
                <p className="text-sm text-slate-800">{item.question}</p>
              </div>
              <Button asChild variant="secondary">
                <Link href="/interview/setup?mode=mixed">Practice this style</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
