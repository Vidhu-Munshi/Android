import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { useAppStore } from '@/store/useAppStore';
import { StatusPill } from '@components/StatusPill';
import { PrimaryButton } from '@components/PrimaryButton';
import { MetricRow } from '@components/MetricRow';
import SyncService from '@services/SyncService';
import RealmService from '@database/RealmService';

type Props = NativeStackScreenProps<RootStackParamList, 'SyncDashboard'>;

const SyncDashboardScreen: React.FC<Props> = () => {
  const status = useAppStore((s) => s.syncStatus);
  const [stats, setStats] = useState({ users: 0, totalLogs: 0, pending: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const reload = async () => {
    setRefreshing(true);
    setStats(await RealmService.getStats());
    setRefreshing(false);
  };

  useEffect(() => { reload(); }, [status.pendingCount]);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ padding: Spacing.lg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
    >
      <View style={styles.row}>
        <Text style={styles.title}>Sync Dashboard</Text>
        <StatusPill
          tone={status.isOnline ? 'success' : 'warning'}
          label={status.isOnline ? 'ONLINE' : 'OFFLINE'}
        />
      </View>

      <View style={styles.card}>
        <MetricRow label="Pending records" value={status.pendingCount} />
        <MetricRow label="Total logs" value={stats.totalLogs} />
        <MetricRow label="Enrolled users" value={stats.users} />
        <MetricRow
          label="Last sync"
          value={status.lastSyncAt ? new Date(status.lastSyncAt).toLocaleString() : 'Never'}
        />
        <MetricRow label="Currently syncing" value={status.isSyncing ? 'Yes' : 'No'} />
        {status.lastError ? <MetricRow label="Last error" value={status.lastError} /> : null}
      </View>

      <PrimaryButton
        title="Sync now"
        onPress={() => SyncService.syncNow()}
        style={{ marginTop: Spacing.lg }}
        disabled={!status.isOnline || status.isSyncing}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  title: { ...Typography.h1 },
  card: { backgroundColor: Colors.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
});

export default SyncDashboardScreen;
