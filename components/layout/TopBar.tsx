'use client';

import { Bell, Search } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

interface TopBarProps {
  title: string;
}

export function TopBar({ title }: TopBarProps) {
  const { setSearchOpen } = useAppStore();

  return (
    <header className="h-12 bg-surface border-b border-border flex items-center justify-between px-6">
      <h1 className="text-sm font-medium text-text-primary">{title}</h1>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-surface-hover rounded border border-border text-text-muted hover:text-text-secondary hover:border-border-light transition-colors"
        >
          <Search size={14} />
          <span className="text-2xs">Search...</span>
          <kbd className="text-2xs bg-dark-bg px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
        </button>

        <button className="relative p-2 rounded hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-colors">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
        </button>
      </div>
    </header>
  );
}
