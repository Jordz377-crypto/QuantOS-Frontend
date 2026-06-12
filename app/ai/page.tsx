'use client';

import { useState } from 'react';
import { useAIValidate, useAIDiagnose, useAIReport } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/shared/Badge';
import { useNavStore } from '@/stores/useNavStore';
import { Brain, CheckCircle, XCircle, AlertTriangle, Loader2, Sparkles } from 'lucide-react';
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

export default function AIWorkspacePage() {
  const validateMutation = useAIValidate();
  const diagnoseMutation = useAIDiagnose();
  const reportMutation = useAIReport();

  const [validateForm, setValidateForm] = useState({
    symbol: '',
    direction: 'LONG',
    entry: '',
    stop: '',
    target: '',
  });
  const [diagnoseForm, setDiagnoseForm] = useState({
    start_date: '',
    end_date: '',
  });
  const [reportType, setReportType] = useState('weekly');

  const [validateResult, setValidateResult] = useState<string | null>(null);
  const [diagnoseResult, setDiagnoseResult] = useState<string | null>(null);
  const [reportResult, setReportResult] = useState<string | null>(null);

  const handleValidate = async () => {
    if (!validateForm.symbol || !validateForm.entry || !validateForm.stop || !validateForm.target) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const result = await validateMutation.mutateAsync({
        symbol: validateForm.symbol,
        direction: validateForm.direction,
        entry: parseFloat(validateForm.entry),
        stop: parseFloat(validateForm.stop),
        target: parseFloat(validateForm.target),
      });
      setValidateResult(result as unknown as string);
    } catch {
      toast.error('Validation failed');
    }
  };

  const handleDiagnose = async () => {
    if (!diagnoseForm.start_date || !diagnoseForm.end_date) {
      toast.error('Please select date range');
      return;
    }

    try {
      const result = await diagnoseMutation.mutateAsync(diagnoseForm);
      setDiagnoseResult(result as unknown as string);
    } catch {
      toast.error('Diagnosis failed');
    }
  };

  const handleGenerateReport = async () => {
    try {
      const result = await reportMutation.mutateAsync({ type: reportType });
      setReportResult(result as unknown as string);
    } catch {
      toast.error('Report generation failed');
    }
  };

  const renderResult = (result: string | null) => {
    if (!result) return null;
    return (
      <div className="mt-4 p-4 bg-surface-hover rounded border border-border">
        <p className="text-xs text-text-secondary whitespace-pre-wrap">{result}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="AI Workspace" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="AI Workspace"
            description="AI-powered trading analysis and advisory tools"
          />

          <div className="bg-warning-muted border border-warning/30 rounded-md p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle size={16} className="text-warning mt-0.5" />
              <div>
                <p className="text-xs text-warning font-medium">AI Advisory System</p>
                <p className="text-2xs text-text-secondary mt-1">
                  All AI responses are advisory only. The AI does not generate trading signals or make
                  trading decisions. Use insights to inform your own judgment.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-surface border border-border rounded-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain size={16} className="text-primary" />
                <h3 className="text-sm font-medium text-text-primary">Trade Setup Validation</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="text-2xs text-text-muted">Symbol</Label>
                  <Input
                    value={validateForm.symbol}
                    onChange={(e) => setValidateForm((prev) => ({ ...prev, symbol: e.target.value }))}
                    placeholder="e.g., BTCUSDT"
                    className="mt-1 bg-surface-hover border-border"
                  />
                </div>
                <div>
                  <Label className="text-2xs text-text-muted">Direction</Label>
                  <Select
                    value={validateForm.direction}
                    onValueChange={(value) => setValidateForm((prev) => ({ ...prev, direction: value }))}
                  >
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LONG">Long</SelectItem>
                      <SelectItem value="SHORT">Short</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label className="text-2xs text-text-muted">Entry</Label>
                    <Input
                      value={validateForm.entry}
                      onChange={(e) => setValidateForm((prev) => ({ ...prev, entry: e.target.value }))}
                      placeholder="0.00"
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                  <div>
                    <Label className="text-2xs text-text-muted">Stop</Label>
                    <Input
                      value={validateForm.stop}
                      onChange={(e) => setValidateForm((prev) => ({ ...prev, stop: e.target.value }))}
                      placeholder="0.00"
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                  <div>
                    <Label className="text-2xs text-text-muted">Target</Label>
                    <Input
                      value={validateForm.target}
                      onChange={(e) => setValidateForm((prev) => ({ ...prev, target: e.target.value }))}
                      placeholder="0.00"
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleValidate}
                  disabled={validateMutation.isPending}
                  className="w-full"
                >
                  {validateMutation.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={14} />
                  ) : (
                    <CheckCircle size={14} className="mr-2" />
                  )}
                  Validate Setup
                </Button>
                {renderResult(validateResult)}
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <XCircle size={16} className="text-danger" />
                <h3 className="text-sm font-medium text-text-primary">Loss Diagnosis</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="text-2xs text-text-muted">Analyze losses for period</Label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-2xs text-text-muted">Start Date</Label>
                    <Input
                      type="date"
                      value={diagnoseForm.start_date}
                      onChange={(e) => setDiagnoseForm((prev) => ({ ...prev, start_date: e.target.value }))}
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                  <div>
                    <Label className="text-2xs text-text-muted">End Date</Label>
                    <Input
                      type="date"
                      value={diagnoseForm.end_date}
                      onChange={(e) => setDiagnoseForm((prev) => ({ ...prev, end_date: e.target.value }))}
                      className="mt-1 bg-surface-hover border-border"
                    />
                  </div>
                </div>
                <Textarea
                  placeholder="Optional: Describe specific issues you want analyzed..."
                  className="bg-surface-hover border-border text-xs"
                  rows={3}
                />
                <Button
                  onClick={handleDiagnose}
                  disabled={diagnoseMutation.isPending}
                  variant="outline"
                  className="w-full"
                >
                  {diagnoseMutation.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={14} />
                  ) : (
                    <XCircle size={14} className="mr-2" />
                  )}
                  Diagnose Losses
                </Button>
                {renderResult(diagnoseResult)}
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={16} className="text-warning" />
                <h3 className="text-sm font-medium text-text-primary">AI Report</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="text-2xs text-text-muted">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger className="mt-1 bg-surface-hover border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily Summary</SelectItem>
                      <SelectItem value="weekly">Weekly Analysis</SelectItem>
                      <SelectItem value="monthly">Monthly Review</SelectItem>
                      <SelectItem value="custom">Custom Analysis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="py-8">
                  <p className="text-2xs text-text-muted text-center">
                    AI will analyze your trading data and generate a comprehensive report with insights and
                    recommendations.
                  </p>
                </div>
                <Button
                  onClick={handleGenerateReport}
                  disabled={reportMutation.isPending}
                  variant="outline"
                  className="w-full"
                >
                  {reportMutation.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={14} />
                  ) : (
                    <Sparkles size={14} className="mr-2" />
                  )}
                  Generate Report
                </Button>
                {renderResult(reportResult)}
              </div>
            </div>
          </div>
        </div>
      </SidebarOffset>
    </div>
  );
}
