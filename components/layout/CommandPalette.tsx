'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

const pages = [
  { path: '/', label: 'Dashboard', description: 'Overview and metrics' },
  { path: '/trading', label: 'Trading', description: 'Live positions and exposure' },
  { path: '/portfolio', label: 'Portfolio', description: 'Analytics and risk metrics' },
  { path: '/positions', label: 'Positions', description: 'Position management' },
  { path: '/bots', label: 'Bots', description: 'Bot management' },
  { path: '/journal', label: 'Journal', description: 'Trade history and notes' },
  { path: '/research', label: 'Research', description: 'Backtests and analysis' },
  { path: '/strategies', label: 'Strategies', description: 'Strategy registry' },
  { path: '/reports', label: 'Reports', description: 'Generated reports' },
  { path: '/ai', label: 'AI Workspace', description: 'AI advisory tools' },
  { path: '/knowledge', label: 'Knowledge', description: 'Knowledge base' },
  { path: '/telemetry', label: 'Telemetry', description: 'System events' },
  { path: '/health', label: 'System Health', description: 'Component status' },
  { path: '/capabilities', label: 'Capabilities', description: 'Capability registry' },
  { path: '/settings', label: 'Settings', description: 'Configuration' },
];

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, setSearchOpen } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setCommandPaletteOpen, setSearchOpen]);

  if (!commandPaletteOpen) return null;

  const filteredPages = pages.filter(
    (page) =>
      page.label.toLowerCase().includes(query.toLowerCase()) ||
      page.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 bg-dark-bg/80 backdrop-blur-sm z-50 flex items-start justify-center pt-[20vh]"
      onClick={() => {
        setCommandPaletteOpen(false);
        setSearchOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl bg-surface border border-border rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <Search size={16} className="text-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, commands..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted outline-none"
            autoFocus
          />
          <kbd className="text-2xs bg-dark-bg px-1.5 py-0.5 rounded border border-border text-text-muted">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {filteredPages.length === 0 ? (
            <div className="p-4 text-center text-text-muted text-sm">No results found</div>
          ) : (
            filteredPages.map((page) => (
              <button
                key={page.path}
                onClick={() => {
                  router.push(page.path);
                  setCommandPaletteOpen(false);
                  setSearchOpen(false);
                  setQuery('');
                }}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-hover transition-colors"
              >
                <div className="text-left">
                  <div className="text-sm text-text-primary">{page.label}</div>
                  <div className="text-2xs text-text-muted">{page.description}</div>
                </div>
                <ArrowRight size={14} className="text-text-muted" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
