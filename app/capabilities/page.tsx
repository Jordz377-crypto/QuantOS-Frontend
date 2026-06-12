'use client';

import { useCapabilities } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/shared/Badge';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { useNavStore } from '@/stores/useNavStore';
import { Layers, ChevronRight, ChevronDown, Package } from 'lucide-react';
import { useState } from 'react';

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

interface Capability {
  name: string;
  version: string;
  status: string;
  children?: Capability[];
}

export default function CapabilitiesPage() {
  const { data: capabilities, isLoading } = useCapabilities();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleExpand = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const renderCapability = (cap: Capability, depth: number = 0) => {
    const hasChildren = cap.children && cap.children.length > 0;
    const isExpanded = expanded[cap.name];

    return (
      <div key={cap.name} style={{ marginLeft: depth * 16 }}>
        <div
          className="flex items-center justify-between p-3 hover:bg-surface-hover rounded cursor-pointer"
          onClick={() => hasChildren && toggleExpand(cap.name)}
        >
          <div className="flex items-center gap-3">
            {hasChildren && (
              <span className="text-text-muted">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
            )}
            {!hasChildren && <span className="w-[14px]" />}
            <Package size={14} className="text-text-muted" />
            <span className="text-xs text-text-primary">{cap.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xs text-text-muted">v{cap.version}</span>
            <StatusIndicator
              status={cap.status === 'active' ? 'online' : 'offline'}
              size="sm"
            />
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className="border-l border-border ml-4">
            {cap.children?.map((child) => renderCapability(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const grouped = capabilities?.reduce((acc, cap) => {
    const category = cap.name.split('.')[0];
    if (!acc[category]) acc[category] = [];
    acc[category].push(cap as unknown as Capability);
    return acc;
  }, {} as Record<string, Capability[]>);

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Capabilities" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Capability Registry"
            description="System capabilities and module status"
          />

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Total Capabilities</p>
              <span className="text-2xl font-mono text-text-primary">{capabilities?.length || 0}</span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Active</p>
              <span className="text-2xl font-mono text-success">
                {capabilities?.filter((c) => c.status === 'active').length || 0}
              </span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <p className="text-2xs text-text-muted uppercase mb-2">Inactive</p>
              <span className="text-2xl font-mono text-text-secondary">
                {capabilities?.filter((c) => c.status !== 'active').length || 0}
              </span>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-md">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-xs text-text-muted uppercase">Modules</h3>
              <Badge variant="primary" size="sm">{capabilities?.length || 0} total</Badge>
            </div>

            {isLoading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-10 bg-surface-hover animate-pulse rounded" />
                ))}
              </div>
            ) : !capabilities || capabilities.length === 0 ? (
              <div className="py-12 text-center text-2xs text-text-muted">
                No capabilities registered
              </div>
            ) : (
              <div className="p-2">
                {grouped && Object.entries(grouped).map(([category, caps]) => (
                  <div key={category} className="mb-2">
                    <div className="flex items-center gap-2 px-3 py-2 text-2xs text-text-muted uppercase">
                      <Layers size={12} />
                      {category}
                    </div>
                    {caps.map((cap) => renderCapability(cap))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
