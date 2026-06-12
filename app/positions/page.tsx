'use client';

import { useState } from 'react';
import { usePositions, useClosePosition, useCloseAllPositions, useExposure } from '@/hooks/useApi';
import { DataTable } from '@/components/shared/DataTable';
import { MetricCard } from '@/components/shared/MetricCard';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { Badge } from '@/components/shared/Badge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DonutChart } from '@/components/charts/DonutChart';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { useNavStore } from '@/stores/useNavStore';
import { AlertTriangle, X, Eye, Layers } from 'lucide-react';
import { toast } from 'sonner';
import type { Position } from '@/lib/api';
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

export default function PositionsPage() {
  const { data: positions, isLoading, refetch } = usePositions();
  const { data: exposure } = useExposure();
  const closePosition = useClosePosition();
  const closeAllPositions = useCloseAllPositions();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [detailPosition, setDetailPosition] = useState<Position | null>(null);

  const handleClosePosition = async (id: string) => {
    try {
      await closePosition.mutateAsync(id);
      toast.success('Position closed');
      setDetailPosition(null);
    } catch {
      toast.error('Failed to close position');
    }
  };

  const handleCloseAll = async () => {
    try {
      await closeAllPositions.mutateAsync();
      toast.success('All positions closed');
      setConfirmOpen(false);
    } catch {
      toast.error('Failed to close all positions');
    }
  };

  const totalPnl = positions?.reduce((sum, p) => sum + p.pnl, 0) || 0;
  const totalExposure = exposure?.reduce((sum, e) => sum + e.exposure, 0) || 0;
  const longCount = positions?.filter((p) => p.direction === 'LONG').length || 0;
  const shortCount = positions?.filter((p) => p.direction === 'SHORT').length || 0;

  const columns: ColumnDef<Position>[] = [
    {
      accessorKey: 'symbol',
      header: 'Symbol',
      cell: ({ row }) => (
        <span className="font-mono text-text-primary">{row.original.symbol}</span>
      ),
    },
    {
      accessorKey: 'direction',
      header: 'Side',
      cell: ({ row }) => (
        <Badge variant={row.original.direction === 'LONG' ? 'success' : 'danger'} size="sm">
          {row.original.direction}
        </Badge>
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
      accessorKey: 'entry_price',
      header: 'Entry',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.entry_price.toFixed(4)}</span>
      ),
    },
    {
      accessorKey: 'current_price',
      header: 'Current',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary">{row.original.current_price.toFixed(4)}</span>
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
      accessorKey: 'pnl_pct',
      header: '%',
      cell: ({ row }) => (
        <span className={`font-mono ${row.original.pnl_pct >= 0 ? 'text-success' : 'text-danger'}`}>
          {row.original.pnl_pct >= 0 ? '+' : ''}{row.original.pnl_pct.toFixed(2)}%
        </span>
      ),
    },
    {
      accessorKey: 'strategy',
      header: 'Strategy',
      cell: ({ row }) => (
        <span className="text-text-muted">{row.original.strategy}</span>
      ),
    },
    {
      accessorKey: 'bot_id',
      header: 'Bot',
      cell: ({ row }) => (
        <span className="font-mono text-2xs text-text-muted">{row.original.bot_id.slice(0, 8)}...</span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDetailPosition(row.original);
            }}
            className="p-1 rounded hover:bg-surface-hover text-text-muted hover:text-text-primary"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClosePosition(row.original.id);
            }}
            className="p-1 rounded hover:bg-danger-muted text-text-muted hover:text-danger"
          >
            <X size={14} />
          </button>
        </div>
      ),
    },
  ];

  const chartData = exposure?.map((e) => ({
    name: e.symbol,
    value: e.exposure,
  })) || [];

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Positions" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Positions"
            description="Manage all open trading positions"
            actions={
              <button
                onClick={() => setConfirmOpen(true)}
                disabled={!positions || positions.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-danger text-white text-xs rounded hover:bg-danger/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <AlertTriangle size={14} />
                Close All
              </button>
            }
          />

          <div className="grid grid-cols-5 gap-4 mb-6">
            <MetricCard label="Total Positions" value={positions?.length || 0} size="sm" />
            <MetricCard label="Long" value={longCount} size="sm" />
            <MetricCard label="Short" value={shortCount} size="sm" />
            <MetricCard label="Total P&L" value={totalPnl} prefix="$" size="sm" />
            <MetricCard label="Total Exposure" value={totalExposure} prefix="$" size="sm" />
          </div>

          <div className="grid grid-cols-4 gap-6">
            <div className="col-span-3 bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-3">Open Positions</h3>
              <DataTable
                data={positions || []}
                columns={columns}
                loading={isLoading}
                emptyMessage="No open positions"
                emptyDescription="You have no open positions"
                pageSize={15}
                onRowClick={(row) => setDetailPosition(row)}
              />
            </div>

            <div className="bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-3">Exposure</h3>
              <DonutChart data={chartData} height={200} showLegend />
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-text-muted">Long Exposure</span>
                  <StatusIndicator status="online" size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-text-muted">Short Exposure</span>
                  <StatusIndicator status="error" size="sm" />
                </div>
              </div>
            </div>
          </div>

          {detailPosition && (
            <div className="fixed inset-0 bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="bg-surface border border-border rounded-lg p-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-text-primary">Position Details</h2>
                  <button
                    onClick={() => setDetailPosition(null)}
                    className="text-text-muted hover:text-text-primary"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Symbol</span>
                    <span className="font-mono text-text-primary">{detailPosition.symbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Direction</span>
                    <Badge variant={detailPosition.direction === 'LONG' ? 'success' : 'danger'} size="sm">
                      {detailPosition.direction}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Volume</span>
                    <span className="font-mono text-text-primary">{detailPosition.volume.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Entry Price</span>
                    <span className="font-mono text-text-primary">{detailPosition.entry_price.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Current Price</span>
                    <span className="font-mono text-text-primary">{detailPosition.current_price.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">P&L</span>
                    <span className={`font-mono ${detailPosition.pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                      {detailPosition.pnl >= 0 ? '+' : ''}${detailPosition.pnl.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Strategy</span>
                    <span className="text-text-primary">{detailPosition.strategy}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleClosePosition(detailPosition.id)}
                  className="w-full mt-4 py-2 bg-danger text-white text-xs rounded hover:bg-danger/80"
                >
                  Close Position
                </button>
              </div>
            </div>
          )}

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Close All Positions"
            description="This will immediately close all open positions. This action cannot be undone."
            confirmLabel="Close All"
            variant="danger"
            onConfirm={handleCloseAll}
          />
        </div>
      </SidebarOffset>
    </div>
  );
}
