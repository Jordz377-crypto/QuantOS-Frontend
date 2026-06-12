'use client';

import { useState } from 'react';
import { useStrategies, useBacktest } from '@/hooks/useApi';
import { MetricCard } from '@/components/shared/MetricCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LineChart } from '@/components/charts/LineChart';
import { Badge } from '@/components/shared/Badge';
import { useNavStore } from '@/stores/useNavStore';
import { Play, Loader2 } from 'lucide-react';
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

export default function ResearchPage() {
  const { data: strategies, isLoading: strategiesLoading } = useStrategies();
  const backtestMutation = useBacktest();
  const [formData, setFormData] = useState({
    strategy: '',
    symbol: '',
    start_date: '',
    end_date: '',
  });
  const [backtestResult, setBacktestResult] = useState<{
    equity_curve: { date: string; value: number }[];
    drawdown: { date: string; value: number }[];
    metrics: {
      win_rate: number;
      profit_factor: number;
      sharpe: number;
      max_dd: number;
      total_trades: number;
    };
  } | null>(null);

  const handleRunBacktest = async () => {
    if (!formData.strategy || !formData.symbol || !formData.start_date || !formData.end_date) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const result = await backtestMutation.mutateAsync(formData);
      setBacktestResult(result as typeof backtestResult);
      toast.success('Backtest completed');
    } catch {
      toast.error('Backtest failed');
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Research Lab" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Research Lab"
            description="Run backtests and analyze strategy performance"
          />

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Run Backtest</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-2xs text-text-muted">Strategy</Label>
                  <Select
                    value={formData.strategy}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, strategy: value }))}
                  >
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue placeholder="Select strategy" />
                    </SelectTrigger>
                    <SelectContent>
                      {strategiesLoading ? (
                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                      ) : (
                        strategies?.map((s) => (
                          <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-2xs text-text-muted">Symbol</Label>
                  <Input
                    value={formData.symbol}
                    onChange={(e) => setFormData((prev) => ({ ...prev, symbol: e.target.value }))}
                    placeholder="e.g., BTCUSDT"
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-2xs text-text-muted">Start Date</Label>
                    <Input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, start_date: e.target.value }))}
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                  <div>
                    <Label className="text-2xs text-text-muted">End Date</Label>
                    <Input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, end_date: e.target.value }))}
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleRunBacktest}
                  disabled={backtestMutation.isPending}
                  className="w-full"
                >
                  {backtestMutation.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={16} />
                  ) : (
                    <Play size={16} className="mr-2" />
                  )}
                  Run Backtest
                </Button>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Available Strategies</h3>
              {strategiesLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-surface-hover animate-pulse rounded" />
                  ))}
                </div>
              ) : !strategies || strategies.length === 0 ? (
                <div className="py-8 text-center text-2xs text-text-muted">
                  No strategies available
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {strategies.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-3 bg-surface-hover rounded"
                    >
                      <div>
                        <p className="text-xs text-text-primary">{s.name}</p>
                        <p className="text-2xs text-text-muted">{s.stage}</p>
                      </div>
                      <Badge
                        variant={
                          s.status === 'passed'
                            ? 'success'
                            : s.status === 'failed'
                            ? 'danger'
                            : 'primary'
                        }
                        size="sm"
                      >
                        {s.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {backtestResult && (
              <>
                <div className="col-span-2 bg-surface border border-border rounded-md p-6">
                  <h3 className="text-sm font-medium text-text-primary mb-4">Performance Metrics</h3>
                  <div className="grid grid-cols-5 gap-4">
                    <MetricCard
                      label="Win Rate"
                      value={backtestResult.metrics.win_rate.toFixed(1)}
                      suffix="%"
                      size="sm"
                    />
                    <MetricCard
                      label="Profit Factor"
                      value={backtestResult.metrics.profit_factor.toFixed(2)}
                      size="sm"
                    />
                    <MetricCard
                      label="Sharpe"
                      value={backtestResult.metrics.sharpe.toFixed(2)}
                      size="sm"
                    />
                    <MetricCard
                      label="Max DD"
                      value={backtestResult.metrics.max_dd.toFixed(1)}
                      suffix="%"
                      size="sm"
                    />
                    <MetricCard
                      label="Total Trades"
                      value={backtestResult.metrics.total_trades}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-6">
                  <h3 className="text-sm font-medium text-text-primary mb-4">Equity Curve</h3>
                  <LineChart
                    data={backtestResult.equity_curve}
                    color="#4F8CFF"
                    height={250}
                  />
                </div>

                <div className="bg-surface border border-border rounded-md p-6">
                  <h3 className="text-sm font-medium text-text-primary mb-4">Drawdown</h3>
                  <LineChart
                    data={backtestResult.drawdown}
                    color="#EF4444"
                    height={250}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
