'use client';

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';

interface LineChartProps {
  data: { date: string; value: number }[];
  dataKey?: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
  loading?: boolean;
  emptyMessage?: string;
}

export function LineChart({
  data,
  dataKey = 'value',
  color = '#4F8CFF',
  height = 200,
  showGrid = true,
  showTooltip = true,
  loading,
  emptyMessage = 'No data available',
}: LineChartProps) {
  if (loading) {
    return <SkeletonCard />;
  }

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />}
        <XAxis
          dataKey="date"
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
        {showTooltip && (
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
        )}
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
