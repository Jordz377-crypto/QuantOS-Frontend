'use client';

import { useStrategies, usePromoteStrategy } from '@/hooks/useApi';
import { Badge } from '@/components/shared/Badge';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { PipelineFunnel } from '@/components/charts/PipelineFunnel';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { useNavStore } from '@/stores/useNavStore';
import { Button } from '@/components/ui/button';
import { ArrowUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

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

const stageOrder = ['research', 'backtest', 'paper', 'live'];
const stageColors: Record<string, string> = {
  research: '#A78BFA',
  backtest: '#4F8CFF',
  paper: '#FBBF24',
  live: '#34D399',
};

export default function StrategiesPage() {
  const { data: strategies, isLoading } = useStrategies();
  const promoteStrategy = usePromoteStrategy();

  const handlePromote = async (id: string) => {
    try {
      await promoteStrategy.mutateAsync(id);
      toast.success('Strategy promoted successfully');
    } catch {
      toast.error('Failed to promote strategy');
    }
  };

  const pipelineStages = stageOrder.map((stage) => ({
    name: stage,
    count: strategies?.filter((s) => s.stage === stage).length || 0,
  }));

  const groupedStrategies = stageOrder.reduce((acc, stage) => {
    acc[stage] = strategies?.filter((s) => s.stage === stage) || [];
    return acc;
  }, {} as Record<string, typeof strategies>);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle size={12} className="text-success" />;
      case 'failed':
        return <XCircle size={12} className="text-danger" />;
      case 'running':
        return <Clock size={12} className="text-warning animate-spin" />;
      default:
        return <Clock size={12} className="text-text-muted" />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Strategy Registry" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Strategy Registry"
            description="Manage and promote strategies through the pipeline"
          />

          <div className="grid grid-cols-4 gap-4 mb-6">
            {stageOrder.map((stage) => (
              <div
                key={stage}
                className="bg-surface border border-border rounded-md p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3
                    className="text-xs font-medium uppercase"
                    style={{ color: stageColors[stage] }}
                  >
                    {stage}
                  </h3>
                  <span className="font-mono text-lg text-text-primary">
                    {groupedStrategies[stage]?.length || 0}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-4">Pipeline Funnel</h3>
              <PipelineFunnel stages={pipelineStages} stageColors={stageColors} loading={isLoading} />
            </div>

            <div className="col-span-2 bg-surface border border-border rounded-md p-4">
              <h3 className="text-xs text-text-muted uppercase mb-4">All Strategies</h3>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : !strategies || strategies.length === 0 ? (
                <div className="py-12 text-center text-2xs text-text-muted border-2 border-dashed border-border rounded">
                  No strategies found
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {strategies.map((strategy) => (
                    <div
                      key={strategy.id}
                      className="flex items-center justify-between p-4 bg-surface-hover rounded border border-border"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-1 h-12 rounded"
                          style={{ backgroundColor: stageColors[strategy.stage] }}
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm text-text-primary">{strategy.name}</p>
                            {getStatusIcon(strategy.status)}
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge
                              variant={
                                strategy.stage === 'live'
                                  ? 'success'
                                  : strategy.stage === 'paper'
                                  ? 'warning'
                                  : 'secondary'
                              }
                              size="sm"
                            >
                              {strategy.stage}
                            </Badge>
                            <span className="text-2xs text-text-muted">
                              Win Rate: {strategy.win_rate.toFixed(1)}%
                            </span>
                            <span className="text-2xs text-text-muted">
                              Sharpe: {strategy.sharpe.toFixed(2)}
                            </span>
                            <span className="text-2xs text-text-muted">
                              PF: {strategy.profit_factor.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {strategy.stage !== 'live' && strategy.status === 'passed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePromote(strategy.id)}
                            disabled={promoteStrategy.isPending}
                          >
                            <ArrowUp size={14} className="mr-1" />
                            Promote
                          </Button>
                        )}
                        <StatusIndicator
                          status={
                            strategy.status === 'passed'
                              ? 'online'
                              : strategy.status === 'failed'
                              ? 'error'
                              : strategy.status === 'running'
                              ? 'running'
                              : 'stopped'
                          }
                          size="sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
