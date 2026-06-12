import { AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  description?: string;
}

export function EmptyState({ message, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-border rounded-md">
      <p className="text-sm text-text-secondary">{message}</p>
      {description && (
        <p className="text-2xs text-text-muted mt-1">{description}</p>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-danger/30 rounded-md bg-danger-muted">
      <AlertCircle size={24} className="text-danger mb-2" />
      <p className="text-sm text-text-secondary">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 px-4 py-2 text-xs bg-danger text-white rounded hover:bg-danger/80 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
