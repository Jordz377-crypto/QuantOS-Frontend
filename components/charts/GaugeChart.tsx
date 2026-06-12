'use client';

import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { useMemo } from 'react';

interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  thresholds?: { value: number; color: string }[];
  label?: string;
  height?: number;
  loading?: boolean;
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  thresholds = [
    { value: 33, color: '#EF4444' },
    { value: 66, color: '#FBBF24' },
    { value: 100, color: '#34D399' },
  ],
  label,
  height = 120,
  loading,
}: GaugeChartProps) {
  const data = useMemo(() => {
    const normalizedValue = ((value - min) / (max - min)) * 100;
    return [{ name: 'value', value: normalizedValue, fill: getThresholdColor(normalizedValue, thresholds) }];
  }, [value, min, max, thresholds]);

  if (loading) {
    return <SkeletonCard />;
  }

  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="90%"
          barSize={10}
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar
            background={{ fill: '#2A2D3A' }}
            dataKey="value"
            cornerRadius={5}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-mono font-semibold text-text-primary">
          {value.toFixed(1)}
        </span>
        {label && <span className="text-2xs text-text-muted">{label}</span>}
      </div>
    </div>
  );
}

function getThresholdColor(
  value: number,
  thresholds: { value: number; color: string }[]
): string {
  for (const threshold of thresholds) {
    if (value <= threshold.value) {
      return threshold.color;
    }
  }
  return thresholds[thresholds.length - 1].color;
}
