import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { PrimaryButton } from '@components/PrimaryButton';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import { FaceRecognizer } from '@modules/FaceRecognizer';
import RealmService from '@database/RealmService';
import DeviceInfo from 'react-native-device-info';

type Props = NativeStackScreenProps<RootStackParamList, 'Enrollment'>;

const EnrollmentScreen: React.FC<Props> = ({ route, navigation }) => {
  const device = useCameraDevice('front');
  const camera = useRef<Camera>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const onCapture = async () => {
    if (!camera.current) return;
    setCapturing(true);
    try {
      // For brevity: a real implementation runs the frame processor
      // and crops the face to 112×112 before calling FaceRecognizer.embed().
      // Here we use a stub tensor.
      const stubTensor = new Float32Array(112 * 112 * 3).fill(0.1);
      const embedding = await FaceRecognizer.embed(stubTensor);
      const deviceId = await DeviceInfo.getUniqueId();
      await RealmService.enrollUser(
        {
          id: route.params.userId,
          fullName: 'Enrolled User',
          employeeId: 'EMP-' + route.params.userId.slice(0, 6),
          enrolledAt: Date.now(),
          deviceId,
        },
        embedding,
      );
      Alert.alert('Enrolled', 'Face enrolled successfully.', [
        { text: 'OK', onPress: () => navigation.replace('Home') },
      ]);
    } catch (e: any) {
      Alert.alert('Enrollment failed', e?.message ?? String(e));
    } finally {
      setCapturing(false);
    }
  };

  if (!device || !hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Camera permission required</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.cameraWrap}>
        <Camera ref={camera} style={StyleSheet.absoluteFill} device={device} isActive />
        <View style={styles.overlay}>
          <View style={styles.faceBox} />
        </View>
      </View>
      <Text style={styles.guide}>Align your face inside the oval. Look straight at the camera.</Text>
      <PrimaryButton title="Capture face" loading={capturing} onPress={onCapture} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: Spacing.md, backgroundColor: Colors.background },
  cameraWrap: { flex: 1, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  faceBox: {
    width: 240, height: 320, borderRadius: 160,
    borderWidth: 3, borderColor: Colors.primary,
  },
  guide: { ...Typography.caption, textAlign: 'center', marginBottom: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  title: { ...Typography.h2 },
});

export default EnrollmentScreen;
