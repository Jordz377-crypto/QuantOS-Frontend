const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api';

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient(API_BASE_URL);

export interface Position {
  id: string;
  symbol: string;
  direction: 'LONG' | 'SHORT';
  volume: number;
  entry_price: number;
  current_price: number;
  pnl: number;
  pnl_pct: number;
  Open_time: string;
  bot_id: string;
  strategy: string;
}

export interface Bot {
  id: string;
  name: string;
  strategy: string;
  symbol: string;
  status: 'running' | 'stopped' | 'error';
  uptime: number;
  trades_today: number;
  pnl_today: number;
}

export interface Strategy {
  id: string;
  name: string;
  stage: 'research' | 'backtest' | 'paper' | 'live';
  status: 'passed' | 'failed' | 'running' | 'pending';
  win_rate: number;
  profit_factor: number;
  sharpe: number;
  max_dd: number;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  symbol: string;
  direction: 'LONG' | 'SHORT';
  entry_price: number;
  exit_price: number;
  volume: number;
  result: 'win' | 'loss' | 'breakeven';
  pnl: number;
  rr: number;
  bot_id: string;
  strategy: string;
  notes?: string;
}

export interface DashboardData {
  equity: number;
  day_pnl: number;
  day_pnl_pct: number;
  open_positions: number;
  active_bots: number;
  win_rate: number;
  sharpe: number;
  max_dd: number;
}

export interface LiveStatus {
  broker_connected: boolean;
  market_open: boolean;
  latency_ms: number;
  last_heartbeat: string;
}

export interface Exposure {
  symbol: string;
  exposure: number;
  pct: number;
}

export interface RiskMetrics {
  var_95: number;
  var_99: number;
  expected_shortfall: number;
  beta: number;
  correlation: number;
}

export interface PortfolioAnalytics {
  equity_curve: { date: string; value: number }[];
  drawdown: { date: string; value: number }[];
  monthly_returns: { month: string; return: number }[];
  risk_metrics: RiskMetrics;
}

export interface SystemHealth {
  component: string;
  status: 'healthy' | 'degraded' | 'down';
  latency_ms: number;
  last_check: string;
  message?: string;
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export interface KnowledgeTopic {
  id: string;
  title: string;
  category: string;
  tags: string[];
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  title: string;
  type: string;
  created_at: string;
  content: string;
}

export interface Settings {
  risk: {
    max_position_size: number;
    max_daily_loss: number;
    max_drawdown: number;
    circuit_breakers: boolean;
  };
  execution: {
    default_slippage: number;
    timeout_ms: number;
    retry_attempts: number;
  };
  notifications: {
    email: boolean;
    slack: boolean;
    discord: boolean;
  };
  display: {
    timezone: string;
    currency: string;
    theme: 'dark';
  };
}
