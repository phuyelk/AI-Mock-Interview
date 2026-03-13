"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CategoryScores } from "@/types/interview";

interface Props {
  scores: CategoryScores;
}

export function ScoreBreakdownChart({ scores }: Props) {
  const data = [
    { name: "Communication", value: scores.communication },
    { name: "Technical", value: scores.technicalDepth },
    { name: "Clarity", value: scores.clarity },
    { name: "Confidence", value: scores.confidence },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} />
          <Tooltip />
          <Bar dataKey="value" fill="#2563EB" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
