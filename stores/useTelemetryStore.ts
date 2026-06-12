import { create } from 'zustand';
import type { TelemetryEvent } from '@/lib/api';

interface TelemetryState {
  connected: boolean;
  events: TelemetryEvent[];
  setConnected: (connected: boolean) => void;
  addEvent: (event: TelemetryEvent) => void;
  clearEvents: () => void;
}

export const useTelemetryStore = create<TelemetryState>((set) => ({
  connected: false,
  events: [],
  setConnected: (connected) => set({ connected }),
  addEvent: (event) => set((state) => ({ events: [event, ...state.events].slice(0, 500) })),
  clearEvents: () => set({ events: [] }),
}));
