'use client';

import { useState, useEffect } from 'react';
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
import { AlertTriangle, X, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Position } from '@/lib/api';
import type { ColumnDef } from '@tanstack/react-table';
import { getWebSocketClient } from '@/lib/websocket';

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

export default function TradingPage() {
  const { data: positions, isLoading, refetch } = usePositions();
  const { data: exposure } = useExposure();
  const closePosition = useClosePosition();
  const closeAllPositions = useCloseAllPositions();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

  useEffect(() => {
    const ws = getWebSocketClient();
    ws.connect();

    const unsubTradeOpened = ws.subscribe('trade_opened', () => {
      refetch();
    });
    const unsubTradeClosed = ws.subscribe('trade_closed', () => {
      refetch();
    });

    return () => {
      unsubTradeOpened();
      unsubTradeClosed();
    };
  }, [refetch]);

  const handleClosePosition = async (id: string) => {
    try {
      await closePosition.mutateAsync(id);
      toast.success('Position closed successfully');
      setSelectedPosition(null);
    } catch (error) {
      toast.error('Failed to close position');
    }
  };

  const handleCloseAll = async () => {
    try {
      await closeAllPositions.mutateAsync();
      toast.success('All positions closed');
      setConfirmOpen(false);
    } catch (error) {
      toast.error('Failed to close all positions');
    }
  };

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
      header: 'Direction',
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
      cell: ({ row }) => {
        const pnl = row.original.pnl;
        return (
          <span className={`font-mono ${pnl >= 0 ? 'text-success' : 'text-danger'}`}>
            {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
          </span>
        );
      },
    },
    {
      accessorKey: 'pnl_pct',
      header: '%',
      cell: ({ row }) => {
        const pct = row.original.pnl_pct;
        return (
          <span className={`font-mono ${pct >= 0 ? 'text-success' : 'text-danger'}`}>
            {pct >= 0 ? '+' : ''}{pct.toFixed(2)}%
          </span>
        );
      },
    },
    {
      accessorKey: 'strategy',
      header: 'Strategy',
      cell: ({ row }) => (
        <span className="text-text-muted">{row.original.strategy}</span>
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
              setSelectedPosition(row.original);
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

  const totalPnl = positions?.reduce((sum, p) => sum + p.pnl, 0) || 0;
  const totalExposure = exposure?.reduce((sum, e) => sum + e.exposure, 0) || 0;

  const chartData = exposure?.map((e) => ({
    name: e.symbol,
    value: e.exposure,
  })) || [];

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Live Trading" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Live Trading"
            description="Monitor and manage open positions"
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

          <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricCard
              label="Open Positions"
              value={positions?.length || 0}
            />
            <MetricCard
              label="Total P&L"
              value={totalPnl}
              prefix="$"
            />
            <MetricCard
              label="Total Exposure"
              value={totalExposure}
              prefix="$"
            />
            <div className="bg-surface border border-border rounded-md p-3">
              <p className="text-2xs text-text-muted uppercase mb-2">Status</p>
              <StatusIndicator status="online" label="Market Connected" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="col-span-2 bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-3">Open Positions</h3>
              <DataTable
                data={positions || []}
                columns={columns}
                loading={isLoading}
                emptyMessage="No open positions"
                emptyDescription="All positions are closed"
                pageSize={10}
                onRowClick={(row) => setSelectedPosition(row)}
              />
            </div>

            <div className="bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-3">Exposure by Symbol</h3>
              <DonutChart
                data={chartData}
                height={250}
                showLegend
              />
            </div>
          </div>

          {selectedPosition && (
            <div className="fixed inset-0 bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="bg-surface border border-border rounded-lg p-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-text-primary">Position Details</h2>
                  <button
                    onClick={() => setSelectedPosition(null)}
                    className="text-text-muted hover:text-text-primary"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Symbol</span>
                    <span className="font-mono text-text-primary">{selectedPosition.symbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Direction</span>
                    <Badge variant={selectedPosition.direction === 'LONG' ? 'success' : 'danger'} size="sm">
                      {selectedPosition.direction}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Volume</span>
                    <span className="font-mono text-text-primary">{selectedPosition.volume.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Entry Price</span>
                    <span className="font-mono text-text-primary">{selectedPosition.entry_price.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Current Price</span>
                    <span className="font-mono text-text-primary">{selectedPosition.current_price.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">P&L</span>
                    <span className={`font-mono ${selectedPosition.pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                      {selectedPosition.pnl >= 0 ? '+' : ''}${selectedPosition.pnl.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Strategy</span>
                    <span className="text-text-primary">{selectedPosition.strategy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xm text-text-muted">Bot ID</span>
                    <span className="font-mono text-text-secondary text-xs">{selectedPosition.bot_id}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleClosePosition(selectedPosition.id);
                  }}
                  className="w-full mt-4 py-2 bg-danger text-white text-xs rounded hover:bg-danger/80 transition-colors"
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
