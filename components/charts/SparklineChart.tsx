'use client';

import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';

interface SparklineChartProps {
  data: { value: number }[];
  color?: string;
  width?: number;
  height?: number;
  loading?: boolean;
  showArea?: boolean;
}

export function SparklineChart({
  data,
  color = '#4F8CFF',
  width,
  height = 40,
  loading,
  showArea = true,
}: SparklineChartProps) {
  if (loading) {
    return <SkeletonCard />;
  }

  if (!data || data.length === 0) {
    return <EmptyState message="No data" />;
  }

  return (
    <ResponsiveContainer width={width || '100%'} height={height}>
      <LineChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          fill={color}
          fillOpacity={showArea ? 0.1 : 0}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
