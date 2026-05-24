/**
 * Zustand store — global app state.
 */
import { create } from 'zustand';
import type { SyncStatus, BenchmarkMetrics } from '@types/index';

interface AppState {
  isReady: boolean;
  setReady: (v: boolean) => void;

  currentUserId?: string;
  setCurrentUserId: (id?: string) => void;

  syncStatus: SyncStatus;
  setSyncStatus: (s: SyncStatus) => void;

  lastBenchmark?: BenchmarkMetrics;
  setLastBenchmark: (b: BenchmarkMetrics) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isReady: false,
  setReady: (v) => set({ isReady: v }),
  currentUserId: undefined,
  setCurrentUserId: (id) => set({ currentUserId: id }),
  syncStatus: {
    pendingCount: 0,
    isOnline: false,
    isSyncing: false,
  },
  setSyncStatus: (s) => set({ syncStatus: s }),
  setLastBenchmark: (b) => set({ lastBenchmark: b }),
}));
