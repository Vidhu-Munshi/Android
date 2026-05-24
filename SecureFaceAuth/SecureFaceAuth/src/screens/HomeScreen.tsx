import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { PrimaryButton } from '@components/PrimaryButton';
import { StatusPill } from '@components/StatusPill';
import { useAppStore } from '@/store/useAppStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const status = useAppStore((s) => s.syncStatus);
  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: Spacing.lg }}>
      <View style={styles.row}>
        <Text style={styles.title}>Secure Face Auth</Text>
        <StatusPill tone={status.isOnline ? 'success' : 'warning'} label={status.isOnline ? 'ONLINE' : 'OFFLINE'} />
      </View>
      <Text style={styles.sub}>Pending sync: {status.pendingCount}</Text>

      <View style={styles.grid}>
        <PrimaryButton title="🔓 Authenticate" onPress={() => navigation.navigate('Authenticate')} style={styles.tile} />
        <PrimaryButton title="➕ Enroll user" variant="ghost" onPress={() => navigation.navigate('Register')} style={styles.tile} />
        <PrimaryButton title="☁️ Sync" variant="ghost" onPress={() => navigation.navigate('SyncDashboard')} style={styles.tile} />
        <PrimaryButton title="⚙️ Settings" variant="ghost" onPress={() => navigation.navigate('Settings')} style={styles.tile} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...Typography.h1 },
  sub: { ...Typography.caption, marginBottom: Spacing.lg },
  grid: { gap: Spacing.md },
  tile: { paddingVertical: Spacing.lg, borderRadius: Radius.lg },
});

export default HomeScreen;
