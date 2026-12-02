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

export function SimpleBarChart({
  data,
  dataKey,
  name,
  color = "#6366f1",
  valueFormatter,
  axisFormatter,
  height = 260,
}: {
  // Chart wrappers accept any row shape; Recharts only needs the selected key.
  data: any[];
  dataKey: string;
  name: string;
  color?: string;
  valueFormatter?: (value: number) => string;
  axisFormatter?: (value: number) => string;
  height?: number;
}) {
  const hasData = data.some(
    (point) => Number((point as Record<string, unknown>)[dataKey]) > 0,
  );

  if (!hasData) {
    return <ChartEmpty label={`No ${name.toLowerCase()} recorded yet`} height={height} />;
  }

  const gradientId = `bar-${dataKey}-${name.replace(/\s+/g, "")}`;

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.98} />
              <stop offset="100%" stopColor={color} stopOpacity={0.5} />
            </linearGradient>
          </defs>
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
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            width={48}
            tickFormatter={(value) =>
              axisFormatter
                ? axisFormatter(Number(value))
                : valueFormatter
                  ? valueFormatter(Number(value))
                  : String(value)
            }
          />
          <Tooltip
            cursor={{ fill: "rgba(99,102,241,0.06)" }}
            content={<ChartTooltip valueFormatter={valueFormatter} />}
          />
          <Bar
            dataKey={dataKey}
            name={name}
            fill={`url(#${gradientId})`}
            radius={[6, 6, 0, 0]}
            maxBarSize={38} isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
