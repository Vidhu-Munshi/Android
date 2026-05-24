/**
 * AuthEngine — orchestrates the full authentication pipeline.
 *
 *   1. Detect face (BlazeFace)
 *   2. Extract FaceMesh landmarks
 *   3. Run active + passive liveness
 *   4. Generate embedding (MobileFaceNet)
 *   5. Match against enrolled gallery
 *   6. Log result locally (encrypted)
 *
 * Target: <1 second end-to-end on mid-range Android.
 */
import { FaceDetector } from './FaceDetector';
import { FaceMesh } from './FaceMesh';
import { FaceRecognizer } from './FaceRecognizer';
import { LivenessDetector } from './LivenessDetector';
import RealmService from '@database/RealmService';
import DeviceInfo from 'react-native-device-info';
import uuid from 'react-native-uuid';
import type {
  AuthenticationResult,
  LivenessChallenge,
  FaceLandmarks,
} from '@types/index';

export interface AuthInput {
  detectionTensor: Float32Array;   // 128×128×3 for BlazeFace
  recognitionTensor: Float32Array; // 112×112×3 for MobileFaceNet
  antiSpoofTensor: Float32Array;   // 80×80×3 for MiniFASNet
  grayscalePatch: Uint8Array;
  patchWidth: number;
  patchHeight: number;
  origWidth: number;
  origHeight: number;
  landmarks: FaceLandmarks;
  challengeSamples: Array<{ landmarks: FaceLandmarks; timestamp: number }>;
  challenges: LivenessChallenge[];
}

export class AuthEngine {
  private static loaded = false;

  static async warmUp(): Promise<void> {
    if (this.loaded) return;
    await Promise.all([
      FaceDetector.load(),
      FaceMesh.load(),
      FaceRecognizer.load(),
      LivenessDetector.load(),
    ]);
    this.loaded = true;
  }

  static async authenticate(input: AuthInput): Promise<AuthenticationResult> {
    const t0 = Date.now();
    const deviceId = await DeviceInfo.getUniqueId();

    // 1. Face detection sanity check
    const detection = await FaceDetector.detect(
      input.detectionTensor, input.origWidth, input.origHeight,
    );
    if (!detection) {
      return this.fail(deviceId, t0, 'No face detected');
    }

    // 2. Liveness
    const livenessStart = Date.now();
    const { completed } = LivenessDetector.evaluateChallenges(
      input.challengeSamples, input.challenges,
    );
    const passive = await LivenessDetector.passiveChecks(
      input.landmarks,
      input.antiSpoofTensor,
      input.grayscalePatch,
      input.patchWidth,
      input.patchHeight,
    );
    const liveness = LivenessDetector.fuse(
      completed, input.challenges, passive, Date.now() - livenessStart,
    );
    if (!liveness.passed) {
      return this.fail(deviceId, t0, 'Liveness failed', 0, liveness.score);
    }

    // 3. Recognition
    const embedding = await FaceRecognizer.embed(input.recognitionTensor);
    const gallery = RealmService.getAllUsers().map((u) => ({
      id: u.id, embedding: Array.from(u.embedding),
    }));
    const match = FaceRecognizer.identify(embedding.vector, gallery);

    const result: AuthenticationResult = {
      success: !!match,
      userId: match?.userId,
      matchScore: match?.score ?? 0,
      livenessScore: liveness.score,
      timestamp: Date.now(),
      deviceId,
      durationMs: Date.now() - t0,
      reason: match ? 'OK' : 'No identity match',
    };

    await RealmService.logAuthAttempt({
      id: String(uuid.v4()),
      userId: result.userId,
      success: result.success,
      matchScore: result.matchScore,
      livenessScore: result.livenessScore,
      timestamp: result.timestamp,
      deviceId,
      synced: false,
      metadata: JSON.stringify({ challenges: completed, passive }),
    });

    return result;
  }

  private static async fail(
    deviceId: string,
    t0: number,
    reason: string,
    matchScore = 0,
    livenessScore = 0,
  ): Promise<AuthenticationResult> {
    const result: AuthenticationResult = {
      success: false,
      matchScore,
      livenessScore,
      timestamp: Date.now(),
      deviceId,
      durationMs: Date.now() - t0,
      reason,
    };
    await RealmService.logAuthAttempt({
      id: String(uuid.v4()),
      success: false, matchScore, livenessScore,
      timestamp: result.timestamp, deviceId, synced: false,
      metadata: JSON.stringify({ reason }),
    });
    return result;
  }
}
