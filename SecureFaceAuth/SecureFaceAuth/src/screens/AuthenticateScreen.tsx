import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { PrimaryButton } from '@components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Authenticate'>;

const AuthenticateScreen: React.FC<Props> = ({ navigation }) => {
  const device = useCameraDevice('front');
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const onStart = () => navigation.replace('Liveness', { mode: 'verify' });

  if (!hasPermission || !device) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
        <Text style={styles.caption}>Requesting camera…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.cameraWrap}>
        <Camera style={StyleSheet.absoluteFill} device={device} isActive />
        <View style={styles.overlay}><View style={styles.faceBox} /></View>
      </View>
      <Text style={styles.title}>Ready to authenticate</Text>
      <Text style={styles.subtitle}>You will be asked to complete a brief liveness challenge.</Text>
      <PrimaryButton title="Start" onPress={onStart} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: Spacing.md, backgroundColor: Colors.background },
  cameraWrap: { flex: 1, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  faceBox: { width: 240, height: 320, borderRadius: 160, borderWidth: 3, borderColor: Colors.primary },
  title: { ...Typography.h2, marginBottom: Spacing.xs },
  subtitle: { ...Typography.caption, marginBottom: Spacing.md },
  caption: { ...Typography.caption, marginTop: Spacing.sm },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
});

export default AuthenticateScreen;
