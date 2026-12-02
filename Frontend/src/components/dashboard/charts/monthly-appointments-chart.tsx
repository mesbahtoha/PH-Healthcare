"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthPoint } from "@/types";
import { ChartEmpty } from "./chart-empty";
import { ChartTooltip } from "./chart-tooltip";

export function MonthlyAppointmentsChart({ data }: { data: MonthPoint[] }) {
  const hasData = data.some((point) => point.total > 0);

  if (!hasData) {
    return <ChartEmpty label="No visits recorded in the last six months" />;
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          barGap={4}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            width={42}
          />
          <Tooltip
            cursor={{ fill: "rgba(99,102,241,0.06)" }}
            content={<ChartTooltip />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8, color: "var(--muted-foreground)" }}
          />
          <Bar
            dataKey="total"
            name="All visits"
            fill="#6366f1"
            radius={[5, 5, 0, 0]}
            maxBarSize={22} isAnimationActive={false}
          />
          <Bar
            dataKey="completed"
            name="Completed"
            fill="#10b981"
            radius={[5, 5, 0, 0]}
            maxBarSize={22} isAnimationActive={false}
          />
          <Bar
            dataKey="cancelled"
            name="Cancelled"
            fill="#f43f5e"
            radius={[5, 5, 0, 0]}
            maxBarSize={22} isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
