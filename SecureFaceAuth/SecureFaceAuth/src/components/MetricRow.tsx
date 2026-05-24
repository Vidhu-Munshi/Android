import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '@theme/index';

interface Props { label: string; value: string | number; unit?: string }

export const MetricRow: React.FC<Props> = ({ label, value, unit }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}{unit ? ` ${unit}` : ''}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  label: { ...Typography.body, color: Colors.textSecondary },
  value: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
});
