"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  strengthsCount: number;
  weaknessesCount: number;
}

export function StrengthWeaknessChart({ strengthsCount, weaknessesCount }: Props) {
  const data = [
    { name: "Strength Signals", value: strengthsCount, color: "#2563EB" },
    { name: "Weakness Signals", value: weaknessesCount, color: "#94A3B8" },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            dataKey="value"
            outerRadius={100}
            innerRadius={58}
            paddingAngle={4}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
