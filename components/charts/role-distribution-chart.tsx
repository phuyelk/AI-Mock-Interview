"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { roleLabels } from "@/lib/utils/constants";
import type { RoleType } from "@/types/interview";

const COLORS = ["#2563EB", "#3B82F6", "#93C5FD", "#94A3B8"];

export function RoleDistributionChart({
  data,
}: {
  data: Array<{ role: RoleType; count: number }>;
}) {
  const normalized = data.length ? data : [{ role: "software_engineering" as RoleType, count: 1 }];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={normalized} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={98} innerRadius={56}>
            {normalized.map((entry, index) => (
              <Cell key={`${entry.role}-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [value, roleLabels[name as RoleType]]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
