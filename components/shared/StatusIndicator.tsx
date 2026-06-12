interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'degraded' | 'running' | 'stopped' | 'error';
  label?: string;
  size?: 'sm' | 'md';
}

export function StatusIndicator({ status, label, size = 'md' }: StatusIndicatorProps) {
  const colors = {
    online: 'bg-success',
    offline: 'bg-text-muted',
    degraded: 'bg-warning',
    running: 'bg-primary',
    stopped: 'bg-text-muted',
    error: 'bg-danger',
  };

  const dotSize = size === 'md' ? 'w-2 h-2' : 'w-1.5 h-1.5';
  const textSize = size === 'md' ? 'text-2xs' : 'text-[10px]';

  return (
    <div className="flex items-center gap-2">
      <span className={`${dotSize} rounded-full ${colors[status]} ${
        status === 'online' || status === 'running' ? 'animate-pulse' : ''
      }`} />
      {label && <span className={`${textSize} text-text-secondary uppercase`}>{label}</span>}
    </div>
  );
}
