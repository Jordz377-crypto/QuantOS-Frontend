'use client';

import { useEffect, useRef } from 'react';
import { useTelemetry } from '@/hooks/useApi';
import { useTelemetryStore } from '@/stores/useTelemetryStore';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/shared/Badge';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { useNavStore } from '@/stores/useNavStore';
import { Activity, Wifi, WifiOff } from 'lucide-react';
import type { TelemetryEvent } from '@/lib/api';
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

export default function TelemetryPage() {
  const { data: initialEvents, isLoading } = useTelemetry();
  const { connected, events, setConnected, addEvent } = useTelemetryStore();
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ws = getWebSocketClient();
    ws.connect();

    const unsubConnect = ws.onConnectionChange((status) => {
      setConnected(status);
    });

    const unsubAll = ws.subscribe('*', (event) => {
      try {
        const data = JSON.parse(event.data) as { type: string; payload: TelemetryEvent };
        if (data.payload) {
          addEvent(data.payload);
        }
      } catch {}
    });

    return () => {
      unsubConnect();
      unsubAll();
    };
  }, [setConnected, addEvent]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [events]);

  const displayEvents = events.length > 0 ? events : initialEvents || [];

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'error':
        return 'danger';
      case 'warning':
        return 'warning';
      default:
        return 'primary';
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Telemetry" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Telemetry"
            description="Real-time system events and metrics"
          />

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              {connected ? (
                <Wifi size={16} className="text-success" />
              ) : (
                <WifiOff size={16} className="text-text-muted" />
              )}
              <span className="text-xs text-text-secondary">
                WebSocket: {connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <StatusIndicator status={connected ? 'online' : 'offline'} label="" />
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-surface border border-border rounded-md p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={14} className="text-primary" />
                <span className="text-2xs text-text-muted uppercase">Events/Min</span>
              </div>
              <span className="text-2xl font-mono text-text-primary">
                {displayEvents.length}
              </span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={14} className="text-danger" />
                <span className="text-2xs text-text-muted uppercase">Errors</span>
              </div>
              <span className="text-2xl font-mono text-danger">
                {displayEvents.filter((e) => e.severity === 'error').length}
              </span>
            </div>
            <div className="bg-surface border border-border rounded-md p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={14} className="text-warning" />
                <span className="text-2xs text-text-muted uppercase">Warnings</span>
              </div>
              <span className="text-2xl font-mono text-warning">
                {displayEvents.filter((e) => e.severity === 'warning').length}
              </span>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-md p-4">
            <h3 className="text-xs text-text-muted uppercase mb-3">Live Event Feed</h3>
            <div
              ref={feedRef}
              className="h-[500px] overflow-y-auto space-y-2"
            >
              {isLoading && events.length === 0 ? (
                <div className="text-center py-12 text-2xs text-text-muted">
                  Connecting to event stream...
                </div>
              ) : displayEvents.length === 0 ? (
                <div className="text-center py-12 text-2xs text-text-muted">
                  No events recorded
                </div>
              ) : (
                displayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 p-2 bg-surface-hover rounded"
                  >
                    <Badge variant={getSeverityVariant(event.severity)} size="sm">
                      {event.severity}
                    </Badge>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-text-primary">{event.type}</span>
                        <span className="text-2xs text-text-muted font-mono">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-2xs text-text-secondary mt-1">{event.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
