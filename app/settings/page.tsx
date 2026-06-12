'use client';

import { useState, useEffect } from 'react';
import { useSettings, useUpdateSettings } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useNavStore } from '@/stores/useNavStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Save, RotateCcw, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Settings } from '@/lib/api';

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

const defaultSettings: Settings = {
  risk: {
    max_position_size: 10000,
    max_daily_loss: 500,
    max_drawdown: 20,
    circuit_breakers: true,
  },
  execution: {
    default_slippage: 0.5,
    timeout_ms: 5000,
    retry_attempts: 3,
  },
  notifications: {
    email: true,
    slack: false,
    discord: false,
  },
  display: {
    timezone: 'UTC',
    currency: 'USD',
    theme: 'dark',
  },
};

export default function SettingsPage() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const [formData, setFormData] = useState<Settings>(defaultSettings);
  const [isDirty, setIsDirty] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const updateNested = <K extends keyof Settings>(
    section: K,
    field: keyof Settings[K],
    value: Settings[K][keyof Settings[K]]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    setIsDirty(true);
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      await updateSettings.mutateAsync(formData);
      setIsDirty(false);
      setSaved(true);
      toast.success('Settings saved');
      setTimeout(() => setSaved(false), 2000);
    } catch {
      toast.error('Failed to save settings');
    }
  };

  const handleReset = () => {
    setFormData(defaultSettings);
    setIsDirty(true);
    setSaved(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-bg">
        <TopBar title="Settings" />
        <SidebarOffset>
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-surface rounded" />
              ))}
            </div>
          </div>
        </SidebarOffset>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Settings" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Settings"
            description="Configure system parameters and preferences"
            actions={
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  disabled={!isDirty}
                >
                  <RotateCcw size={14} className="mr-1" />
                  Reset
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={!isDirty || updateSettings.isPending}
                >
                  {updateSettings.isPending ? (
                    <Loader2 size={14} className="mr-2 animate-spin" />
                  ) : saved ? (
                    <Check size={14} className="mr-2" />
                  ) : (
                    <Save size={14} className="mr-2" />
                  )}
                  {saved ? 'Saved' : 'Save'}
                </Button>
              </div>
            }
          />

          <div className="space-y-6">
            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Risk Management</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-2xs text-text-muted">Max Position Size</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs">$</span>
                    <Input
                      type="number"
                      value={formData.risk.max_position_size}
                      onChange={(e) =>
                        updateNested('risk', 'max_position_size', parseFloat(e.target.value) || 0)
                      }
                      className="pl-7 bg-surface-hover border-border"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Max Daily Loss</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs">$</span>
                    <Input
                      type="number"
                      value={formData.risk.max_daily_loss}
                      onChange={(e) =>
                        updateNested('risk', 'max_daily_loss', parseFloat(e.target.value) || 0)
                      }
                      className="pl-7 bg-surface-hover border-border"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Max Drawdown (%)</Label>
                  <Input
                    type="number"
                    value={formData.risk.max_drawdown}
                    onChange={(e) =>
                      updateNested('risk', 'max_drawdown', parseFloat(e.target.value) || 0)
                    }
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-2xs text-text-muted">Circuit Breakers</Label>
                  <Switch
                    checked={formData.risk.circuit_breakers}
                    onCheckedChange={(checked) => updateNested('risk', 'circuit_breakers', checked)}
                  />
                </div>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Execution</h3>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <Label className="text-2xs text-text-muted">Default Slippage (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.execution.default_slippage}
                    onChange={(e) =>
                      updateNested('execution', 'default_slippage', parseFloat(e.target.value) || 0)
                    }
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Timeout (ms)</Label>
                  <Input
                    type="number"
                    value={formData.execution.timeout_ms}
                    onChange={(e) =>
                      updateNested('execution', 'timeout_ms', parseInt(e.target.value) || 0)
                    }
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Retry Attempts</Label>
                  <Input
                    type="number"
                    value={formData.execution.retry_attempts}
                    onChange={(e) =>
                      updateNested('execution', 'retry_attempts', parseInt(e.target.value) || 0)
                    }
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Notifications</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="flex items-center justify-between p-3 bg-surface-hover rounded">
                  <Label className="text-2xs text-text-muted">Email</Label>
                  <Switch
                    checked={formData.notifications.email}
                    onCheckedChange={(checked) => updateNested('notifications', 'email', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-hover rounded">
                  <Label className="text-2xs text-text-muted">Slack</Label>
                  <Switch
                    checked={formData.notifications.slack}
                    onCheckedChange={(checked) => updateNested('notifications', 'slack', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-hover rounded">
                  <Label className="text-2xs text-text-muted">Discord</Label>
                  <Switch
                    checked={formData.notifications.discord}
                    onCheckedChange={(checked) => updateNested('notifications', 'discord', checked)}
                  />
                </div>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Display</h3>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <Label className="text-2xs text-text-muted">Timezone</Label>
                  <Select
                    value={formData.display.timezone}
                    onValueChange={(value) => updateNested('display', 'timezone', value)}
                  >
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern</SelectItem>
                      <SelectItem value="America/Chicago">Central</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific</SelectItem>
                      <SelectItem value="Europe/London">London</SelectItem>
                      <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Currency</Label>
                  <Select
                    value={formData.display.currency}
                    onValueChange={(value) => updateNested('display', 'currency', value)}
                  >
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="JPY">JPY</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Theme</Label>
                  <Select
                    value={formData.display.theme}
                    onValueChange={(value) => updateNested('display', 'theme', value)}
                  >
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
