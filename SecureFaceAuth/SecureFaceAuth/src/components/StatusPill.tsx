import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@theme/index';

interface Props {
  label: string;
  tone: 'success' | 'danger' | 'warning' | 'info';
}

export const StatusPill: React.FC<Props> = ({ label, tone }) => {
  const map: Record<Props['tone'], string> = {
    success: Colors.success,
    danger: Colors.danger,
    warning: Colors.warning,
    info: Colors.primary,
  };
  return (
    <View style={[styles.pill, { backgroundColor: map[tone] + '22', borderColor: map[tone] }]}>
      <View style={[styles.dot, { backgroundColor: map[tone] }]} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill, borderWidth: 1, alignSelf: 'flex-start',
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  label: { ...Typography.caption, color: Colors.textPrimary },
});
