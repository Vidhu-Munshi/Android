import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { PrimaryButton } from '@components/PrimaryButton';
import { StatusPill } from '@components/StatusPill';
import { MetricRow } from '@components/MetricRow';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

const ResultScreen: React.FC<Props> = ({ route, navigation }) => {
  const { result } = route.params;
  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: Spacing.lg }}>
      <View style={styles.headRow}>
        <Text style={styles.title}>{result.success ? 'Authenticated' : 'Denied'}</Text>
        <StatusPill
          tone={result.success ? 'success' : 'danger'}
          label={result.success ? 'PASS' : 'FAIL'}
        />
      </View>
      {result.reason && <Text style={styles.reason}>{result.reason}</Text>}

      <View style={styles.card}>
        <MetricRow label="Match score" value={result.matchScore.toFixed(3)} />
        <MetricRow label="Liveness score" value={result.livenessScore.toFixed(3)} />
        <MetricRow label="Total time" value={result.durationMs} unit="ms" />
        <MetricRow label="Device ID" value={result.deviceId.slice(0, 12) + '…'} />
        <MetricRow label="Timestamp" value={new Date(result.timestamp).toLocaleString()} />
      </View>

      <PrimaryButton title="Done" onPress={() => navigation.replace('Home')} style={{ marginTop: Spacing.lg }} />
      <PrimaryButton
        title="Try again"
        variant="ghost"
        onPress={() => navigation.replace('Authenticate')}
        style={{ marginTop: Spacing.sm }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  title: { ...Typography.h1 },
  reason: { ...Typography.caption, marginBottom: Spacing.md },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
});

export default ResultScreen;
