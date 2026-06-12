'use client';

import { SkeletonCard } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { clsx } from 'clsx';

interface FunnelStage {
  name: string;
  count: number;
}

interface PipelineFunnelProps {
  stages: FunnelStage[];
  stageColors?: Record<string, string>;
  loading?: boolean;
  emptyMessage?: string;
}

const DEFAULT_COLORS: Record<string, string> = {
  research: '#A78BFA',
  backtest: '#4F8CFF',
  paper: '#FBBF24',
  live: '#34D399',
};

export function PipelineFunnel({
  stages,
  stageColors = DEFAULT_COLORS,
  loading,
  emptyMessage = 'No strategies in pipeline',
}: PipelineFunnelProps) {
  if (loading) {
    return <SkeletonCard />;
  }

  if (!stages || stages.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  const maxCount = Math.max(...stages.map((s) => s.count));

  return (
    <div className="space-y-2">
      {stages.map((stage, index) => {
        const width = maxCount > 0 ? (stage.count / maxCount) * 100 : 0;
        const color = stageColors[stage.name.toLowerCase()] || '#4F8CFF';

        return (
          <div key={stage.name} className="relative">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-secondary uppercase">{stage.name}</span>
              <span className="text-xs font-mono text-text-primary">{stage.count}</span>
            </div>
            <div className="h-6 bg-surface-hover rounded overflow-hidden">
              <div
                className={clsx(
                  'h-full rounded transition-all duration-500',
                  'flex items-center justify-end pr-2'
                )}
                style={{
                  width: `${width}%`,
                  backgroundColor: color,
                  opacity: 0.8 + (width / 100) * 0.2,
                }}
              >
                {width > 15 && (
                  <span className="text-2xs font-mono text-white">{stage.count}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
