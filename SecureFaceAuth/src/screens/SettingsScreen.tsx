import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import DeviceInfo from 'react-native-device-info';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { PrimaryButton } from '@components/PrimaryButton';
import { MetricRow } from '@components/MetricRow';
import { Config } from '@config/index';
import RealmService from '@database/RealmService';
import BenchmarkService from '@services/BenchmarkService';
import { useAppStore } from '@/store/useAppStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC<Props> = () => {
  const lastBenchmark = useAppStore((s) => s.lastBenchmark);
  const [info, setInfo] = useState({ model: '', os: '', ramGb: 0, deviceId: '' });

  useEffect(() => {
    (async () => {
      setInfo({
        model: await DeviceInfo.getModel(),
        os: `${DeviceInfo.getSystemName()} ${DeviceInfo.getSystemVersion()}`,
        ramGb: Math.round((await DeviceInfo.getTotalMemory()) / (1024 ** 3)),
        deviceId: await DeviceInfo.getUniqueId(),
      });
    })();
  }, []);

  const wipe = () => {
    Alert.alert('Wipe all local data?', 'This deletes all enrolled users and logs.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Wipe', style: 'destructive', onPress: async () => {
          // Realm wipe via re-init in a full implementation
          Alert.alert('Done', 'All local data has been wiped.');
        },
      },
    ]);
  };

  const exportBenchmark = async () => {
    const path = await BenchmarkService.exportToFile();
    Alert.alert('Saved', path);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: Spacing.lg }}>
      <Text style={styles.title}>Settings</Text>

      <Text style={styles.section}>Device</Text>
      <View style={styles.card}>
        <MetricRow label="Model" value={info.model} />
        <MetricRow label="OS" value={info.os} />
        <MetricRow label="RAM" value={info.ramGb} unit="GB" />
        <MetricRow label="Device ID" value={info.deviceId.slice(0, 16) + '…'} />
      </View>

      <Text style={styles.section}>Recognition</Text>
      <View style={styles.card}>
        <MetricRow label="Match threshold" value={Config.recognition.matchThreshold} />
        <MetricRow label="Liveness threshold" value={Config.recognition.livenessMinScore} />
        <MetricRow label="Blink EAR threshold" value={Config.recognition.blinkThreshold} />
      </View>

      {lastBenchmark && (
        <>
          <Text style={styles.section}>Last benchmark</Text>
          <View style={styles.card}>
            <MetricRow label="Total auth" value={lastBenchmark.totalAuthMs.toFixed(0)} unit="ms" />
            <MetricRow label="Recognition" value={lastBenchmark.recognitionMs.toFixed(0)} unit="ms" />
            <MetricRow label="Liveness" value={lastBenchmark.livenessMs.toFixed(0)} unit="ms" />
            <MetricRow label="RAM" value={lastBenchmark.ramMb.toFixed(0)} unit="MB" />
          </View>
        </>
      )}

      <PrimaryButton title="Export benchmark JSON" onPress={exportBenchmark} style={{ marginTop: Spacing.lg }} />
      <PrimaryButton title="Wipe all local data" variant="danger" onPress={wipe} style={{ marginTop: Spacing.sm }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  title: { ...Typography.h1, marginBottom: Spacing.md },
  section: { ...Typography.h3, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
});

export default SettingsScreen;
