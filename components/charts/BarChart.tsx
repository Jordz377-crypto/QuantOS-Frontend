'use client';

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';

interface BarChartProps {
  data: { [key: string]: string | number }[];
  dataKey: string;
  nameKey?: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  loading?: boolean;
  emptyMessage?: string;
}

export function BarChart({
  data,
  dataKey,
  nameKey = 'name',
  color = '#4F8CFF',
  height = 200,
  showGrid = true,
  loading,
  emptyMessage = 'No data available',
}: BarChartProps) {
  if (loading) {
    return <SkeletonCard />;
  }

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />}
        <XAxis
          dataKey={nameKey}
          tick={{ fontSize: 10, fill: '#8B8FA3' }}
          tickLine={{ stroke: '#2A2D3A' }}
          axisLine={{ stroke: '#2A2D3A' }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: '#8B8FA3' }}
          tickLine={{ stroke: '#2A2D3A' }}
          axisLine={{ stroke: '#2A2D3A' }}
          tickFormatter={(value) => value.toLocaleString()}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1D28',
            border: '1px solid #2A2D3A',
            borderRadius: '4px',
            fontSize: '12px',
          }}
          labelStyle={{ color: '#E8EAF0' }}
          itemStyle={{ color: '#4F8CFF' }}
        />
        <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
