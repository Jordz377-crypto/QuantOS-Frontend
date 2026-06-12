'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';

interface DonutChartProps {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  loading?: boolean;
  emptyMessage?: string;
  showLegend?: boolean;
}

const COLORS = ['#4F8CFF', '#34D399', '#FBBF24', '#EF4444', '#A78BFA', '#F472B6'];

export function DonutChart({
  data,
  height = 200,
  innerRadius = 60,
  outerRadius = 80,
  loading,
  emptyMessage = 'No data available',
  showLegend = true,
}: DonutChartProps) {
  if (loading) {
    return <SkeletonCard />;
  }

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1D28',
            border: '1px solid #2A2D3A',
            borderRadius: '4px',
            fontSize: '12px',
          }}
          formatter={(value: number) => value.toLocaleString()}
        />
        {showLegend && (
          <Legend
            wrapperStyle={{ fontSize: '11px' }}
            formatter={(value) => <span className="text-text-secondary">{value}</span>}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}
