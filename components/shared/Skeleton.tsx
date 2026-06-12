export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-3 border-b border-border">
      <div className="h-4 w-24 bg-surface-hover rounded animate-pulse" />
      <div className="h-4 w-16 bg-surface-hover rounded animate-pulse" />
      <div className="h-4 w-20 bg-surface-hover rounded animate-pulse" />
      <div className="h-4 w-12 bg-surface-hover rounded animate-pulse" />
      <div className="h-4 w-16 bg-surface-hover rounded animate-pulse" />
      <div className="flex-1 h-4 bg-surface-hover rounded animate-pulse" />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-surface border border-border rounded-md p-4">
      <div className="h-3 w-20 bg-surface-hover rounded animate-pulse mb-2" />
      <div className="h-6 w-24 bg-surface-hover rounded animate-pulse mb-1" />
      <div className="h-3 w-16 bg-surface-hover rounded animate-pulse" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="border border-border rounded-md overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ columns = 4 }: { columns?: number }) {
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {Array.from({ length: columns }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
