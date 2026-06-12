import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  prefix?: string;
  suffix?: string;
  size?: 'sm' | 'md';
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
  prefix,
  suffix,
  size = 'md',
}: MetricCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;
  const isNeutral = change === 0;

  return (
    <div className="bg-surface border border-border rounded-md p-3">
      <p className="text-2xs text-text-muted uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className={`font-mono font-medium text-text-primary ${size === 'md' ? 'text-lg' : 'text-base'}`}>
          {prefix}
          {typeof value === 'number' ? value.toLocaleString() : value}
          {suffix}
        </span>
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-1 mt-1">
          {isPositive && <TrendingUp size={12} className="text-success" />}
          {isNegative && <TrendingDown size={12} className="text-danger" />}
          {isNeutral && <Minus size={12} className="text-text-muted" />}
          <span
            className={`text-2xs font-mono ${
              isPositive ? 'text-success' : isNegative ? 'text-danger' : 'text-text-muted'
            }`}
          >
            {isPositive && '+'}
            {change.toFixed(2)}%
          </span>
          {changeLabel && <span className="text-2xs text-text-muted">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}
