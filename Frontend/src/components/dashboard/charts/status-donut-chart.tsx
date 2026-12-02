"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { StatusPoint } from "@/types";
import { ChartEmpty } from "./chart-empty";
import { ChartTooltip } from "./chart-tooltip";

const COLORS: Record<string, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#6366f1",
  ONGOING: "#8b5cf6",
  COMPLETED: "#10b981",
  CANCELLED: "#f43f5e",
  APPROVED: "#10b981",
  REJECTED: "#f43f5e",
  PUBLISHED: "#6366f1",
  DRAFT: "#94a3b8",
};

function humanize(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function StatusDonutChart({
  data,
  totalLabel = "Total",
  centerValue,
}: {
  data: StatusPoint[];
  totalLabel?: string;
  centerValue?: number;
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const displayTotal = centerValue ?? total;

  if (total === 0) {
    return <ChartEmpty label="No records to summarise yet" height={260} />;
  }

  const chartData = data.map((item) => ({
    ...item,
    label: humanize(item.status),
    color: COLORS[item.status] ?? "#6366f1",
  }));

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative mx-auto h-[200px] w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData.filter((item) => item.count > 0)}
              dataKey="count"
              nameKey="label"
              innerRadius={62}
              outerRadius={90}
              paddingAngle={3}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {chartData
                .filter((item) => item.count > 0)
                .map((item) => (
                  <Cell key={item.status} fill={item.color} />
                ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
            {displayTotal}
          </span>
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {totalLabel}
          </span>
        </div>
      </div>

      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2">
        {chartData.map((item) => (
          <li
            key={item.status}
            className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate">{item.label}</span>
            <span className="ml-auto font-semibold text-foreground tabular-nums">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
