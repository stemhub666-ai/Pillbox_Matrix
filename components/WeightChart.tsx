"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatNumber } from "@/lib/time";
import type { RecentWeightPoint } from "@/types/mqtt";

interface WeightChartProps {
  points: RecentWeightPoint[];
}

export default function WeightChart({ points }: WeightChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 text-sm text-slate-500">
        等待最近 30 条 filteredWeight 数据后显示曲线。
      </div>
    );
  }

  const data = points.map((point, index) => ({
    index: index + 1,
    filteredWeight: Number(point.filteredWeight.toFixed(2)),
    baselineWeight: Number(point.baselineWeight.toFixed(2)),
    netLoadWeight: Number(point.netLoadWeight.toFixed(2))
  }));

  return (
    <div className="h-72 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
          <XAxis
            dataKey="index"
            stroke="#64748b"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              `${formatNumber(value, 2)} g`,
              name
            ]}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="filteredWeight"
            name="filteredWeight"
            stroke="#0ea5e9"
            strokeWidth={3}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="baselineWeight"
            name="baselineWeight"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="netLoadWeight"
            name="netLoadWeight"
            stroke="#f97316"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
