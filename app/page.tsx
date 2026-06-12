'use client';

import { useDashboard, useLiveStatus, usePositions, useBots } from '@/hooks/useApi';
import { MetricCard } from '@/components/shared/MetricCard';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { SkeletonGrid } from '@/components/shared/Skeleton';
import { TopBar } from '@/components/layout/TopBar';
import { PageHeader } from '@/components/shared/PageHeader';
import { SparklineChart } from '@/components/charts/SparklineChart';
import { Badge } from '@/components/shared/Badge';
import { TrendingUp, TrendingDown, Bot, Activity, AlertCircle, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useNavStore } from '@/stores/useNavStore';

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

export default function HomePage() {
  const { data: dashboard, isLoading: dashboardLoading } = useDashboard();
  const { data: liveStatus, isLoading: liveLoading } = useLiveStatus();
  const { data: positions, isLoading: positionsLoading } = usePositions();
  const { data: bots, isLoading: botsLoading } = useBots();

  const loading = dashboardLoading || liveLoading;

  const activeBots = bots?.filter((b) => b.status === 'running').length || 0;
  const recentPositions = positions?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Dashboard" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Dashboard"
            description="System overview and key metrics"
          />

          {loading ? (
            <SkeletonGrid columns={4} />
          ) : (
            <>
              <div className="grid grid-cols-4 gap-4 mb-6">
                <MetricCard
                  label="Total Equity"
                  value={dashboard?.equity || 0}
                  prefix="$"
                  change={dashboard?.day_pnl_pct}
                  changeLabel="today"
                />
                <MetricCard
                  label="Day P&L"
                  value={dashboard?.day_pnl || 0}
                  prefix="$"
                  change={dashboard?.day_pnl_pct}
                />
                <MetricCard
                  label="Open Positions"
                  value={dashboard?.open_positions || 0}
                />
                <MetricCard
                  label="Active Bots"
                  value={dashboard?.active_bots || 0}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-3">System Status</h3>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xs text-text-secondary">Broker Connection</span>
                    <StatusIndicator
                      status={liveStatus?.broker_connected ? 'online' : 'offline'}
                      label={liveStatus?.broker_connected ? 'Connected' : 'Disconnected'}
                    />
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xs text-text-secondary">Market Status</span>
                    <StatusIndicator
                      status={liveStatus?.market_open ? 'online' : 'offline'}
                      label={liveStatus?.market_open ? 'Open' : 'Closed'}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xs text-text-secondary">API Latency</span>
                    <span className="font-mono text-xs text-text-primary">
                      {liveStatus?.latency_ms || 0}ms
                    </span>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-3">Performance</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-2xs text-text-muted">Win Rate</p>
                      <p className="text-lg font-mono text-text-primary">
                        {(dashboard?.win_rate || 0).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-2xs text-text-muted">Sharpe Ratio</p>
                      <p className="text-lg font-mono text-text-primary">
                        {(dashboard?.sharpe || 0).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-2xs text-text-muted">Max Drawdown</p>
                      <p className="text-lg font-mono text-danger">
                        {(dashboard?.max_dd || 0).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-2xs text-text-muted">Active Bots</p>
                      <p className="text-lg font-mono text-text-primary">
                        {activeBots} / {bots?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-3">Equity Sparkline (7D)</h3>
                  <SparklineChart
                    data={[
                      { value: dashboard?.equity ? dashboard.equity * 0.97 : 97000 },
                      { value: dashboard?.equity ? dashboard.equity * 0.98 : 98000 },
                      { value: dashboard?.equity ? dashboard.equity * 0.975 : 97500 },
                      { value: dashboard?.equity ? dashboard.equity * 0.99 : 99000 },
                      { value: dashboard?.equity ? dashboard.equity * 1.01 : 101000 },
                      { value: dashboard?.equity ? dashboard.equity * 1.005 : 100500 },
                      { value: dashboard?.equity || 100000 },
                    ]}
                    color={dashboard?.day_pnl && dashboard.day_pnl >= 0 ? '#34D399' : '#EF4444'}
                    height={60}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-md p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs text-text-muted uppercase">Recent Positions</h3>
                    <Link href="/positions" className="text-2xs text-primary hover:underline flex items-center">
                      View All <ChevronRight size={12} />
                    </Link>
                  </div>
                  {positionsLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-surface-hover animate-pulse rounded" />
                      ))}
                    </div>
                  ) : recentPositions.length === 0 ? (
                    <div className="py-8 text-center text-2xs text-text-muted">
                      No open positions
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {recentPositions.map((pos) => (
                        <div
                          key={pos.id}
                          className="flex items-center justify-between p-2 bg-surface-hover rounded"
                        >
                          <div className="flex items-center gap-3">
                            <Badge variant={pos.direction === 'LONG' ? 'success' : 'danger'} size="sm">
                              {pos.direction}
                            </Badge>
                            <span className="font-mono text-xs text-text-primary">{pos.symbol}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-mono text-xs text-text-secondary">
                              {pos.volume.toFixed(4)}
                            </span>
                            <span
                              className={`font-mono text-xs ${
                                pos.pnl >= 0 ? 'text-success' : 'text-danger'
                              }`}
                            >
                              {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs text-text-muted uppercase">Active Bots</h3>
                    <Link href="/bots" className="text-2xs text-primary hover:underline flex items-center">
                      Manage <ChevronRight size={12} />
                    </Link>
                  </div>
                  {botsLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-surface-hover animate-pulse rounded" />
                      ))}
                    </div>
                  ) : !bots || bots.length === 0 ? (
                    <div className="py-8 text-center text-2xs text-text-muted">
                      No bots configured
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {bots.slice(0, 5).map((bot) => (
                        <div
                          key={bot.id}
                          className="flex items-center justify-between p-2 bg-surface-hover rounded"
                        >
                          <div className="flex items-center gap-3">
                            <Bot size={14} className="text-text-muted" />
                            <div>
                              <p className="text-xs text-text-primary">{bot.name}</p>
                              <p className="text-2xs text-text-muted">{bot.strategy}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusIndicator
                              status={bot.status}
                              size="sm"
                            />
                            <span
                              className={`font-mono text-xs ${
                                bot.pnl_today >= 0 ? 'text-success' : 'text-danger'
                              }`}
                            >
                              {bot.pnl_today >= 0 ? '+' : ''}${bot.pnl_today.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </SidebarOffset>
    </div>
  );
}
