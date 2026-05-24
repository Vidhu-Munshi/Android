import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Spacing, Typography } from '@theme/index';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const isReady = useAppStore((s) => s.isReady);

  useEffect(() => {
    if (isReady) {
      const t = setTimeout(() => navigation.replace('Login'), 600);
      return () => clearTimeout(t);
    }
  }, [isReady, navigation]);

  return (
    <View style={styles.root}>
      <Text style={styles.logo}>🔐</Text>
      <Text style={styles.title}>Secure Face Auth</Text>
      <Text style={styles.subtitle}>Offline-first · Encrypted · Privacy-preserving</Text>
      <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Spacing.xl }} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  logo: { fontSize: 64, marginBottom: Spacing.md },
  title: { ...Typography.h1 },
  subtitle: { ...Typography.caption, marginTop: Spacing.xs },
});

export default SplashScreen;
