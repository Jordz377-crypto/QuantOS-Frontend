'use client';

import { useBots, useStartBot, useStopBot } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/ui/button';
import { useNavStore } from '@/stores/useNavStore';
import { Play, Square, Bot, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { SkeletonCard } from '@/components/shared/Skeleton';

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

export default function BotsPage() {
  const { data: bots, isLoading } = useBots();
  const startBot = useStartBot();
  const stopBot = useStopBot();

  const handleStart = async (id: string) => {
    try {
      await startBot.mutateAsync(id);
      toast.success('Bot started successfully');
    } catch {
      toast.error('Failed to start bot');
    }
  };

  const handleStop = async (id: string) => {
    try {
      await stopBot.mutateAsync(id);
      toast.success('Bot stopped');
    } catch {
      toast.error('Failed to stop bot');
    }
  };

  const runningBots = bots?.filter((b) => b.status === 'running').length || 0;
  const totalPnl = bots?.reduce((sum, b) => sum + b.pnl_today, 0) || 0;

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Bot Management" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Bot Management"
            description="Start, stop, and configure trading bots"
          />

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Total Bots</p>
              <span className="text-2xl font-mono text-text-primary">{bots?.length || 0}</span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Running</p>
              <span className="text-2xl font-mono text-success">{runningBots}</span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Today's P&L</p>
              <span className={`text-2xl font-mono ${totalPnl >= 0 ? 'text-success' : 'text-danger'}`}>
                {totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : !bots || bots.length === 0 ? (
            <div className="py-12 text-center text-2xs text-text-muted border-2 border-dashed border-border rounded-md">
              No bots configured
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {bots.map((bot) => (
                <div
                  key={bot.id}
                  className={`bg-surface border rounded-md p-4 transition-colors ${
                    bot.status === 'running'
                      ? 'border-success/50'
                      : bot.status === 'error'
                      ? 'border-danger/50'
                      : 'border-border'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded ${
                          bot.status === 'running'
                            ? 'bg-success-muted text-success'
                            : bot.status === 'error'
                            ? 'bg-danger-muted text-danger'
                            : 'bg-surface-hover text-text-muted'
                        }`}
                      >
                        <Bot size={16} />
                      </div>
                      <div>
                        <h3 className="text-sm text-text-primary">{bot.name}</h3>
                        <p className="text-2xs text-text-muted">{bot.strategy}</p>
                      </div>
                    </div>
                    <StatusIndicator status={bot.status} size="sm" />
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-2xs text-text-muted">Symbol</span>
                      <span className="font-mono text-xs text-text-secondary">{bot.symbol}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xs text-text-muted">Trades Today</span>
                      <span className="font-mono text-xs text-text-secondary">{bot.trades_today}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xs text-text-muted">Uptime</span>
                      <div className="flex items-center gap-1">
                        <Clock size={10} className="text-text-muted" />
                        <span className="font-mono text-xs text-text-secondary">
                          {Math.floor(bot.uptime / 3600)}h {Math.floor((bot.uptime % 3600) / 60)}m
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xs text-text-muted">P&L Today</span>
                      <div className="flex items-center gap-1">
                        {bot.pnl_today >= 0 ? (
                          <TrendingUp size={12} className="text-success" />
                        ) : (
                          <TrendingDown size={12} className="text-danger" />
                        )}
                        <span
                          className={`font-mono text-xs ${
                            bot.pnl_today >= 0 ? 'text-success' : 'text-danger'
                          }`}
                        >
                          {bot.pnl_today >= 0 ? '+' : ''}${bot.pnl_today.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {bot.status === 'running' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStop(bot.id)}
                        disabled={stopBot.isPending}
                        className="flex-1"
                      >
                        <Square size={12} className="mr-2" />
                        Stop
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleStart(bot.id)}
                        disabled={startBot.isPending}
                        className="flex-1"
                      >
                        <Play size={12} className="mr-2" />
                        Start
                      </Button>
                    )}
                    <Button size="sm" variant="ghost">
                      Configure
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SidebarOffset>
    </div>
  );
}
