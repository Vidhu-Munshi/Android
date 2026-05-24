import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';
import { Colors, Spacing, Typography, Radius } from '@theme/index';
import type { LivenessChallenge } from '@types/index';
import { AuthEngine } from '@modules/AuthEngine';

type Props = NativeStackScreenProps<RootStackParamList, 'Liveness'>;

const PROMPTS: Record<LivenessChallenge, string> = {
  BLINK: '👁️  Blink your eyes',
  SMILE: '😊  Smile naturally',
  TURN_LEFT: '⬅️  Turn your head left',
  TURN_RIGHT: '➡️  Turn your head right',
  NOD: '⬇️  Nod your head',
};

const LivenessScreen: React.FC<Props> = ({ navigation }) => {
  const device = useCameraDevice('front');
  const challenges = useMemo<LivenessChallenge[]>(
    () => ['BLINK', 'SMILE', 'TURN_LEFT'],
    [],
  );
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    // Simulated step-through (the actual implementation drives this from
    // the frame processor & FaceMesh callbacks)
    const t = setTimeout(async () => {
      if (stepIdx < challenges.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        // Run full pipeline (stub inputs)
        const stubFloat = (size: number) => new Float32Array(size).fill(0.1);
        const result = await AuthEngine.authenticate({
          detectionTensor: stubFloat(128 * 128 * 3),
          recognitionTensor: stubFloat(112 * 112 * 3),
          antiSpoofTensor: stubFloat(80 * 80 * 3),
          grayscalePatch: new Uint8Array(80 * 80).fill(128),
          patchWidth: 80, patchHeight: 80,
          origWidth: 640, origHeight: 480,
          landmarks: { leftEye: [], rightEye: [], mouth: [], nose: { x: 0, y: 0 } },
          challengeSamples: [],
          challenges,
        });
        navigation.replace('Result', { result });
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [stepIdx, challenges, navigation]);

  if (!device) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <View style={styles.cameraWrap}>
        <Camera style={StyleSheet.absoluteFill} device={device} isActive />
        <View style={styles.overlay}><View style={styles.faceBox} /></View>
      </View>
      <Text style={styles.prompt}>{PROMPTS[challenges[stepIdx]]}</Text>
      <Text style={styles.progress}>Step {stepIdx + 1} of {challenges.length}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: Spacing.md, backgroundColor: Colors.background },
  cameraWrap: { flex: 1, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  faceBox: { width: 240, height: 320, borderRadius: 160, borderWidth: 3, borderColor: Colors.success },
  prompt: { ...Typography.h2, textAlign: 'center', marginBottom: Spacing.xs },
  progress: { ...Typography.caption, textAlign: 'center' },
});

export default LivenessScreen;
