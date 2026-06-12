import { clsx } from 'clsx';

interface BadgeProps {
  variant: 'success' | 'warning' | 'danger' | 'primary' | 'secondary';
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

export function Badge({ variant, children, size = 'md' }: BadgeProps) {
  const variants = {
    success: 'bg-success-muted text-success',
    warning: 'bg-warning-muted text-warning',
    danger: 'bg-danger-muted text-danger',
    primary: 'bg-primary-muted text-primary',
    secondary: 'bg-surface-hover text-text-secondary',
  };

  const sizes = {
    sm: 'px-1.5 py-0.5 text-[10px]',
    md: 'px-2 py-1 text-2xs',
  };

  return (
    <span className={clsx('inline-flex items-center rounded font-medium', variants[variant], sizes[size])}>
      {children}
    </span>
  );
}
