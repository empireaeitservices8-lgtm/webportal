"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export function BarAnalyticsChart({
  data,
  color = "#2865A5",
  valuePrefix = "",
  height = 240,
}: {
  data: { label: string; value: number }[];
  color?: string;
  valuePrefix?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E4" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "#77827C", fontWeight: 600 }}
            axisLine={{ stroke: "#E1E9E4" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#77827C" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) =>
              `${valuePrefix}${Number(v).toLocaleString("en-IN")}`
            }
          />
          <Tooltip
            cursor={{ fill: "#F5F8F6" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E1E9E4",
              fontSize: 12,
            }}
            formatter={(val) => [
              `${valuePrefix}${Number(val ?? 0).toLocaleString("en-IN")}`,
              "Total",
            ]}
          />
          <Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
