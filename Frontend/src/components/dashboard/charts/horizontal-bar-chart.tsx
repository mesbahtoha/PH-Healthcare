"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartEmpty } from "./chart-empty";
import { ChartTooltip } from "./chart-tooltip";

export function HorizontalBarChart({
  data,
  name = "Count",
  color = "#8b5cf6",
  height = 280,
}: {
  data: { name: string; count: number }[];
  name?: string;
  color?: string;
  height?: number;
}) {
  const hasData = data.some((item) => item.count > 0);

  if (!hasData) {
    return <ChartEmpty label="No data available yet" height={height} />;
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
        >
          <defs>
            <linearGradient id="hbar-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity={0.55} />
              <stop offset="100%" stopColor={color} stopOpacity={0.98} />
            </linearGradient>
          </defs>
          <CartesianGrid
            horizontal={false}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={126}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--foreground)" }}
          />
          <Tooltip
            cursor={{ fill: "rgba(139,92,246,0.06)" }}
            content={<ChartTooltip />}
          />
          <Bar
            dataKey="count"
            name={name}
            fill="url(#hbar-gradient)"
            radius={[0, 6, 6, 0]}
            maxBarSize={20} isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
