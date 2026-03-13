"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";
import type { AnalyticsOverview } from "@/types/analytics";

export function ReadinessRadarChart({
  categoryAverages,
}: {
  categoryAverages: AnalyticsOverview["categoryAverages"];
}) {
  const data = [
    { metric: "Communication", value: categoryAverages.communication },
    { metric: "Technical", value: categoryAverages.technicalDepth },
    { metric: "Clarity", value: categoryAverages.clarity },
    { metric: "Confidence", value: categoryAverages.confidence },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "#64748B", fontSize: 12 }} />
          <Radar dataKey="value" stroke="#2563EB" fill="#2563EB" fillOpacity={0.3} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
