/**
 * SyncService — offline-first sync to AWS API Gateway.
 *
 * Workflow:
 *   1. Listen to NetInfo for connectivity restoration
 *   2. Query Realm for unsynced AuthLog records
 *   3. POST in batches to /sync/logs
 *   4. Mark synced=true on success
 *   5. Trigger purge of stale synced records
 *
 * AWS is OPTIONAL — system remains fully functional offline.
 */
import NetInfo from '@react-native-community/netinfo';
import axios, { AxiosInstance } from 'axios';
import RealmService from '@database/RealmService';
import { Config } from '@config/index';
import type { SyncStatus } from '@types/index';

type Listener = (status: SyncStatus) => void;

class SyncService {
  private client: AxiosInstance;
  private isOnline = false;
  private isSyncing = false;
  private lastSyncAt?: number;
  private lastError?: string;
  private listeners: Set<Listener> = new Set();
  private retryTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.client = axios.create({
      baseURL: Config.aws.apiGatewayUrl,
      timeout: 15_000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  start(): () => void {
    const unsub = NetInfo.addEventListener((state) => {
      const online = !!state.isConnected && !!state.isInternetReachable;
      this.isOnline = online;
      this.emit();
      if (online) this.syncNow();
    });
    return unsub;
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private async emit(): Promise<void> {
    const stats = await RealmService.getStats();
    const status: SyncStatus = {
      pendingCount: stats.pending,
      lastSyncAt: this.lastSyncAt,
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
      lastError: this.lastError,
    };
    this.listeners.forEach((l) => l(status));
  }

  async syncNow(): Promise<void> {
    if (this.isSyncing || !this.isOnline) return;
    if (!Config.aws.apiGatewayUrl) {
      // AWS not configured — silently no-op
      return;
    }
    this.isSyncing = true;
    this.lastError = undefined;
    this.emit();

    try {
      const pending = RealmService.getPendingLogs();
      if (pending.length === 0) {
        this.lastSyncAt = Date.now();
        this.isSyncing = false;
        this.emit();
        return;
      }

      const batches = chunk(pending, Config.sync.batchSize);
      for (const batch of batches) {
        const payload = batch.map((log) => ({
          id: log.id, userId: log.userId, success: log.success,
          matchScore: log.matchScore, livenessScore: log.livenessScore,
          timestamp: log.timestamp, deviceId: log.deviceId,
          metadata: log.metadata,
        }));
        const res = await this.client.post('/sync/logs', { records: payload });
        if (res.status >= 200 && res.status < 300) {
          await RealmService.markLogsSynced(batch.map((b) => b.id));
        } else {
          throw new Error(`Sync failed HTTP ${res.status}`);
        }
      }

      await RealmService.purgeOldSyncedLogs();
      this.lastSyncAt = Date.now();
    } catch (e: any) {
      this.lastError = e?.message ?? String(e);
      this.scheduleRetry();
    } finally {
      this.isSyncing = false;
      this.emit();
    }
  }

  private scheduleRetry(): void {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = setTimeout(() => this.syncNow(), Config.sync.retryIntervalMs);
  }
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default new SyncService();
