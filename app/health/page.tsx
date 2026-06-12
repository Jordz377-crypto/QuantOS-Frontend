'use client';

import { useSystemHealth } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { Badge } from '@/components/shared/Badge';
import { useNavStore } from '@/stores/useNavStore';
import { Server, Database, Globe, Zap, Shield, BarChart, Clock } from 'lucide-react';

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

const componentIcons: Record<string, React.ReactNode> = {
  broker: <Server size={16} />,
  database: <Database size={16} />,
  websocket: <Globe size={16} />,
  execution: <Zap size={16} />,
  risk: <Shield size={16} />,
  analytics: <BarChart size={16} />,
  scheduler: <Clock size={16} />,
};

export default function HealthPage() {
  const { data: health, isLoading } = useSystemHealth();

  const overallStatus = health?.every((h) => h.status === 'healthy')
    ? 'healthy'
    : health?.some((h) => h.status === 'down')
    ? 'down'
    : 'degraded';

  const healthyCount = health?.filter((h) => h.status === 'healthy').length || 0;
  const degradedCount = health?.filter((h) => h.status === 'degraded').length || 0;
  const downCount = health?.filter((h) => h.status === 'down').length || 0;

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="System Health" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="System Health"
            description="Monitor system component status"
          />

          <div className="bg-surface border border-border rounded-md p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-text-primary mb-1">Overall Status</h3>
                <p className="text-2xs text-text-muted">
                  {healthyCount} healthy, {degradedCount} degraded, {downCount} down
                </p>
              </div>
              <StatusIndicator
                status={
                  overallStatus === 'healthy'
                    ? 'online'
                    : overallStatus === 'down'
                    ? 'error'
                    : 'degraded'
                }
                label={overallStatus.toUpperCase()}
                size="md"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {isLoading ? (
              <div className="col-span-2 text-center py-12 text-2xs text-text-muted">
                Loading system status...
              </div>
            ) : !health || health.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-2xs text-text-muted border-2 border-dashed border-border rounded">
                No health data available
              </div>
            ) : (
              health.map((item) => (
                <div
                  key={item.component}
                  className="bg-surface border border-border rounded-md p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded ${
                          item.status === 'healthy'
                            ? 'bg-success-muted text-success'
                            : item.status === 'down'
                            ? 'bg-danger-muted text-danger'
                            : 'bg-warning-muted text-warning'
                        }`}
                      >
                        {componentIcons[item.component] || <Server size={16} />}
                      </div>
                      <div>
                        <h4 className="text-sm text-text-primary capitalize">{item.component}</h4>
                        <p className="text-2xs text-text-muted">
                          Last check: {new Date(item.last_check).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <StatusIndicator
                      status={
                        item.status === 'healthy'
                          ? 'online'
                          : item.status === 'down'
                          ? 'error'
                          : 'degraded'
                      }
                      label={item.status}
                      size="sm"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">Latency</span>
                    <span className="font-mono text-text-secondary">{item.latency_ms}ms</span>
                  </div>

                  {item.message && (
                    <div className="mt-3 p-2 bg-surface-hover rounded text-2xs text-text-secondary">
                      {item.message}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="mt-6 bg-surface border border-border rounded-md p-4">
            <h3 className="text-xs text-text-muted uppercase mb-3">Status Legend</h3>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <StatusIndicator status="online" size="sm" />
                <span className="text-2xs text-text-secondary">Healthy</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIndicator status="degraded" size="sm" />
                <span className="text-2xs text-text-secondary">Degraded</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIndicator status="error" size="sm" />
                <span className="text-2xs text-text-secondary">Down</span>
              </div>
            </div>
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
