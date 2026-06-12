'use client';

import { usePortfolio, useRiskMetrics } from '@/hooks/useApi';
import { MetricCard } from '@/components/shared/MetricCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { GaugeChart } from '@/components/charts/GaugeChart';
import { SkeletonCard } from '@/components/shared/Skeleton';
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

export default function PortfolioPage() {
  const { data: portfolio, isLoading: portfolioLoading } = usePortfolio();
  const { data: risk, isLoading: riskLoading } = useRiskMetrics();

  const loading = portfolioLoading || riskLoading;

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Portfolio Analytics" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Portfolio Analytics"
            description="Performance metrics and risk analysis"
          />

          {loading ? (
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-4 mb-6">
                <MetricCard
                  label="VaR (95%)"
                  value={risk?.var_95 || 0}
                  prefix="$"
                  size="sm"
                />
                <MetricCard
                  label="VaR (99%)"
                  value={risk?.var_99 || 0}
                  prefix="$"
                  size="sm"
                />
                <MetricCard
                  label="Expected Shortfall"
                  value={risk?.expected_shortfall || 0}
                  prefix="$"
                  size="sm"
                />
                <MetricCard
                  label="Beta"
                  value={risk?.beta?.toFixed(2) || '0.00'}
                  size="sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-4">Equity Curve</h3>
                  <LineChart
                    data={portfolio?.equity_curve || []}
                    color="#4F8CFF"
                    height={250}
                    loading={portfolioLoading}
                  />
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-4">Drawdown</h3>
                  <LineChart
                    data={portfolio?.drawdown || []}
                    color="#EF4444"
                    height={250}
                    loading={portfolioLoading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-6">
                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-4">Monthly Returns</h3>
                  <BarChart
                    data={portfolio?.monthly_returns?.map((m) => ({
                      name: m.month,
                      return: m.return,
                    })) || []}
                    dataKey="return"
                    nameKey="name"
                    color="#4F8CFF"
                    height={250}
                    loading={portfolioLoading}
                  />
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-4">VaR Distribution</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <GaugeChart
                        value={risk?.var_95 || 0}
                        max={10000}
                        label="VaR 95%"
                        loading={riskLoading}
                        height={120}
                      />
                    </div>
                    <div>
                      <GaugeChart
                        value={risk?.var_99 || 0}
                        max={15000}
                        label="VaR 99%"
                        loading={riskLoading}
                        height={120}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-4">Risk Metrics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-2xs text-text-muted">Expected Shortfall</span>
                      <span className="font-mono text-sm text-text-primary">
                        ${risk?.expected_shortfall?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-2xs text-text-muted">Beta</span>
                      <span className="font-mono text-sm text-text-primary">
                        {risk?.beta?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-2xs text-text-muted">Correlation</span>
                      <span className="font-mono text-sm text-text-primary">
                        {risk?.correlation?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </SidebarOffset>
    </div>
  );
}
