'use client';

import { useState } from 'react';
import { useJournal } from '@/hooks/useApi';
import { DataTable } from '@/components/shared/DataTable';
import { MetricCard } from '@/components/shared/MetricCard';
import { Badge } from '@/components/shared/Badge';
import { FilterBar, type FilterConfig } from '@/components/shared/FilterBar';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { useNavStore } from '@/stores/useNavStore';
import type { JournalEntry } from '@/lib/api';
import type { ColumnDef } from '@tanstack/react-table';

function SidebarOffset({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useNavStore();
  return (
    <div
      className="transition-all duration-300"
      style={{ marginLeft: sidebarCollapsed ? '64px' : '224px' }}
    >
      {children}
    </div>
  );
}

export default function JournalPage() {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const { data: entries, isLoading } = useJournal({
    bot_id: filters.bot_id || undefined,
    symbol: filters.symbol || undefined,
    direction: filters.direction !== 'all' ? filters.direction : undefined,
    result: filters.result !== 'all' ? filters.result : undefined,
  });

  const filterConfigs: FilterConfig[] = [
    {
      key: 'search',
      label: 'Search',
      type: 'search',
      placeholder: 'Search trades...',
    },
    {
      key: 'direction',
      label: 'Direction',
      type: 'select',
      options: [
        { value: 'LONG', label: 'Long' },
        { value: 'SHORT', label: 'Short' },
      ],
    },
    {
      key: 'result',
      label: 'Result',
      type: 'select',
      options: [
        { value: 'win', label: 'Win' },
        { value: 'loss', label: 'Loss' },
        { value: 'breakeven', label: 'Breakeven' },
      ],
    },
    {
      key: 'date',
      label: 'Date',
      type: 'date',
    },
  ];

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const totalTrades = entries?.length || 0;
  const winningTrades = entries?.filter((e) => e.result === 'win').length || 0;
  const losingTrades = entries?.filter((e) => e.result === 'loss').length || 0;
  const totalPnl = entries?.reduce((sum, e) => sum + e.pnl, 0) || 0;
  const avgRR = (entries && entries.length > 0) ? entries.reduce((sum, e) => sum + e.rr, 0) / entries.length : 0;
  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  const columns: ColumnDef<JournalEntry>[] = [
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary text-xs">
          {new Date(row.original.date).toLocaleDateString()}
        </span>
      ),
    },
    {
      accessorKey: 'symbol',
      header: 'Symbol',
      cell: ({ row }) => (
        <span className="font-mono text-text-primary">{row.original.symbol}</span>
      ),
    },
    {
      accessorKey: 'direction',
      header: 'Direction',
      cell: ({ row }) => (
        <Badge variant={row.original.direction === 'LONG' ? 'success' : 'danger'} size="sm">
          {row.original.direction}
        </Badge>
      ),
    },
    {
      accessorKey: 'entry_price',
      header: 'Entry',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.entry_price.toFixed(4)}</span>
      ),
    },
    {
      accessorKey: 'exit_price',
      header: 'Exit',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.exit_price.toFixed(4)}</span>
      ),
    },
    {
      accessorKey: 'volume',
      header: 'Volume',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.volume.toFixed(4)}</span>
      ),
    },
    {
      accessorKey: 'pnl',
      header: 'P&L',
      cell: ({ row }) => (
        <span className={`font-mono ${row.original.pnl >= 0 ? 'text-success' : 'text-danger'}`}>
          {row.original.pnl >= 0 ? '+' : ''}${row.original.pnl.toFixed(2)}
        </span>
      ),
    },
    {
      accessorKey: 'rr',
      header: 'R:R',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.rr.toFixed(2)}R</span>
      ),
    },
    {
      accessorKey: 'result',
      header: 'Result',
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.result === 'win'
              ? 'success'
              : row.original.result === 'loss'
              ? 'danger'
              : 'secondary'
          }
          size="sm"
        >
          {row.original.result}
        </Badge>
      ),
    },
    {
      accessorKey: 'strategy',
      header: 'Strategy',
      cell: ({ row }) => (
        <span className="text-text-muted">{row.original.strategy}</span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Trade Journal" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Trade Journal"
            description="Review and analyze your trade history"
          />

          <div className="grid grid-cols-6 gap-4 mb-6">
            <MetricCard label="Total Trades" value={totalTrades} size="sm" />
            <MetricCard label="Win Rate" value={winRate.toFixed(1)} suffix="%" size="sm" />
            <MetricCard label="Total P&L" value={totalPnl} prefix="$" size="sm" />
            <MetricCard label="Avg R:R" value={avgRR.toFixed(2)} suffix="R" size="sm" />
            <MetricCard label="Wins" value={winningTrades} size="sm" />
            <MetricCard label="Losses" value={losingTrades} size="sm" />
          </div>

          <div className="mb-4">
            <FilterBar
              filters={filterConfigs}
              values={filters}
              onChange={handleFilterChange}
              onClear={clearFilters}
            />
          </div>

          <div className="bg-surface border border-border rounded-md p-4">
            <DataTable
              data={entries || []}
              columns={columns}
              loading={isLoading}
              emptyMessage="No journal entries"
              emptyDescription="Your trade history will appear here"
              pageSize={20}
            />
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
