import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { api, type DashboardData, type LiveStatus, type Position, type Bot, type Strategy, type JournalEntry, type Exposure, type RiskMetrics, type PortfolioAnalytics, type SystemHealth, type TelemetryEvent, type KnowledgeTopic, type Report, type Settings } from '@/lib/api';

export function useDashboard(): UseQueryResult<DashboardData, Error> {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<DashboardData>('/home'),
    refetchInterval: 10000,
  });
}

export function useLiveStatus(): UseQueryResult<LiveStatus, Error> {
  return useQuery({
    queryKey: ['live'],
    queryFn: () => api.get<LiveStatus>('/live'),
    refetchInterval: 5000,
  });
}

export function usePositions(): UseQueryResult<Position[], Error> {
  return useQuery({
    queryKey: ['positions'],
    queryFn: () => api.get<Position[]>('/positions'),
    refetchInterval: 5000,
  });
}

export function useClosePosition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/positions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
  });
}

export function useCloseAllPositions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete('/positions'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
  });
}

export function useExposure(): UseQueryResult<Exposure[], Error> {
  return useQuery({
    queryKey: ['exposure'],
    queryFn: () => api.get<Exposure[]>('/exposure'),
    refetchInterval: 10000,
  });
}

export function useRiskMetrics(): UseQueryResult<RiskMetrics, Error> {
  return useQuery({
    queryKey: ['risk'],
    queryFn: () => api.get<RiskMetrics>('/risk'),
    refetchInterval: 30000,
  });
}

export function usePortfolio(): UseQueryResult<PortfolioAnalytics, Error> {
  return useQuery({
    queryKey: ['portfolio'],
    queryFn: () => api.get<PortfolioAnalytics>('/portfolio'),
    refetchInterval: 30000,
  });
}

export function useBots(): UseQueryResult<Bot[], Error> {
  return useQuery({
    queryKey: ['bots'],
    queryFn: () => api.get<Bot[]>('/bots'),
    refetchInterval: 15000,
  });
}

export function useStartBot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/bots/${id}/start`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bots'] });
    },
  });
}

export function useStopBot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/bots/${id}/stop`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bots'] });
    },
  });
}

export function useStrategies(): UseQueryResult<Strategy[], Error> {
  return useQuery({
    queryKey: ['strategies'],
    queryFn: () => api.get<Strategy[]>('/strategies'),
    refetchInterval: 15000,
  });
}

export function usePromoteStrategy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/strategies/${id}/promote`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['strategies'] });
    },
  });
}

export function useJournal(params?: { bot_id?: string; symbol?: string; direction?: string; result?: string; start_date?: string; end_date?: string }): UseQueryResult<JournalEntry[], Error> {
  const searchParams = new URLSearchParams();
  if (params?.bot_id) searchParams.set('bot_id', params.bot_id);
  if (params?.symbol) searchParams.set('symbol', params.symbol);
  if (params?.direction) searchParams.set('direction', params.direction);
  if (params?.result) searchParams.set('result', params.result);
  if (params?.start_date) searchParams.set('start_date', params.start_date);
  if (params?.end_date) searchParams.set('end_date', params.end_date);

  const query = searchParams.toString();
  return useQuery({
    queryKey: ['journal', params],
    queryFn: () => api.get<JournalEntry[]>(`/journal${query ? `?${query}` : ''}`),
    refetchInterval: 60000,
  });
}

export function useKnowledge(): UseQueryResult<KnowledgeTopic[], Error> {
  return useQuery({
    queryKey: ['knowledge'],
    queryFn: () => api.get<KnowledgeTopic[]>('/knowledge'),
    refetchInterval: 60000,
  });
}

export function useSearch(query: string): UseQueryResult<KnowledgeTopic[], Error> {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => api.get<KnowledgeTopic[]>(`/search?q=${encodeURIComponent(query)}&scope=all`),
    enabled: query.length > 0,
  });
}

export function useReports(): UseQueryResult<Report[], Error> {
  return useQuery({
    queryKey: ['reports'],
    queryFn: () => api.get<Report[]>('/reports'),
    refetchInterval: 60000,
  });
}

export function useGenerateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (type: string) => api.post('/reports', { type }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useSystemHealth(): UseQueryResult<SystemHealth[], Error> {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<SystemHealth[]>('/system'),
    refetchInterval: 10000,
  });
}

export function useTelemetry(): UseQueryResult<TelemetryEvent[], Error> {
  return useQuery({
    queryKey: ['telemetry'],
    queryFn: () => api.get<TelemetryEvent[]>('/telemetry'),
    refetchInterval: 2000,
  });
}

export function useSettings(): UseQueryResult<Settings, Error> {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get<Settings>('/settings'),
    refetchInterval: 60000,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Settings) => api.put('/settings', settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });
}

export function useBacktest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: { strategy: string; symbol: string; start_date: string; end_date: string }) =>
      api.post('/backtests', config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['strategies'] });
    },
  });
}

export function useAIValidate() {
  return useMutation({
    mutationFn: (setup: { symbol: string; direction: string; entry: number; stop: number; target: number }) =>
      api.post('/ai/validate', setup),
  });
}

export function useAIDiagnose() {
  return useMutation({
    mutationFn: (params: { start_date: string; end_date: string }) =>
      api.post('/ai/diagnose', params),
  });
}

export function useAIReport() {
  return useMutation({
    mutationFn: (params: { type: string }) =>
      api.post('/ai/report', params),
  });
}

export function useCapabilities(): UseQueryResult<{ name: string; version: string; status: string }[], Error> {
  return useQuery({
    queryKey: ['capabilities'],
    queryFn: () => api.get<{ name: string; version: string; status: string }[]>('/capabilities'),
    refetchInterval: 60000,
  });
}
