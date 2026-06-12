'use client';

import { useState } from 'react';
import { useReports, useGenerateReport } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { DataTable } from '@/components/shared/DataTable';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useNavStore } from '@/stores/useNavStore';
import { FileText, Plus, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Report } from '@/lib/api';
import type { ColumnDef } from '@tanstack/react-table';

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

const reportTypes = [
  { value: 'daily', label: 'Daily Summary' },
  { value: 'weekly', label: 'Weekly Analysis' },
  { value: 'monthly', label: 'Monthly Review' },
  { value: 'strategy', label: 'Strategy Performance' },
  { value: 'risk', label: 'Risk Assessment' },
];

export default function ReportsPage() {
  const { data: reports, isLoading } = useReports();
  const generateReport = useGenerateReport();
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [reportType, setReportType] = useState('daily');

  const handleGenerate = async () => {
    try {
      await generateReport.mutateAsync(reportType);
      toast.success('Report generated successfully');
    } catch {
      toast.error('Failed to generate report');
    }
  };

  const columns: ColumnDef<Report>[] = [
    {
      accessorKey: 'created_at',
      header: 'Date',
      cell: ({ row }) => (
        <span className="font-mono text-text-secondary text-xs">
          {new Date(row.original.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <span className="text-text-primary">{row.original.title}</span>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => (
        <Badge variant="secondary" size="sm">
          {row.original.type}
        </Badge>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Reports" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Reports"
            description="Generate and review trading reports"
            actions={
              <div className="flex items-center gap-2">
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="w-40 bg-surface-hover border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleGenerate} disabled={generateReport.isPending}>
                  {generateReport.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={16} />
                  ) : (
                    <Plus size={16} className="mr-2" />
                  )}
                  Generate
                </Button>
              </div>
            }
          />

          {selectedReport ? (
            <div className="bg-surface border border-border rounded-md">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <FileText size={16} className="text-text-muted" />
                  <div>
                    <h2 className="text-sm font-medium text-text-primary">{selectedReport.title}</h2>
                    <p className="text-2xs text-text-muted">
                      Generated {new Date(selectedReport.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 rounded hover:bg-surface-hover text-text-muted hover:text-text-primary"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 max-h-[600px] overflow-y-auto">
                <div className="prose prose-sm prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap font-mono text-xs text-text-secondary bg-surface-hover p-4 rounded">
                    {selectedReport.content}
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-md p-4">
              <DataTable
                data={reports || []}
                columns={columns}
                loading={isLoading}
                emptyMessage="No reports generated"
                emptyDescription="Generate your first report using the button above"
                pageSize={15}
                onRowClick={(row) => setSelectedReport(row)}
              />
            </div>
          )}
        </div>
      </SidebarOffset>
    </div>
  );
}
