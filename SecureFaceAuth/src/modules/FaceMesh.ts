/**
 * FaceMesh — MediaPipe 468-landmark extraction.
 *
 * Used for:
 *   • Eye Aspect Ratio (EAR) — blink detection
 *   • Mouth Aspect Ratio (MAR) — smile detection
 *   • Head pose (yaw/pitch/roll) — active liveness
 *   • Texture region sampling — passive liveness
 */
import { MediaPipeFaceMesh } from 'react-native-mediapipe';
import type { FaceLandmarks, Point } from '@types/index';

// MediaPipe FaceMesh canonical indices
export const LandmarkIdx = {
  // Eyes (6-point EAR algorithm)
  leftEye: [33, 160, 158, 133, 153, 144],
  rightEye: [263, 387, 385, 362, 380, 373],
  // Mouth corners + lip apex
  mouthCorners: [61, 291],
  upperLip: 13,
  lowerLip: 14,
  // Pose reference
  noseTip: 1,
  chin: 152,
  leftCheek: 234,
  rightCheek: 454,
  forehead: 10,
} as const;

export class FaceMesh {
  private static instance: MediaPipeFaceMesh | null = null;

  static async load(): Promise<void> {
    if (this.instance) return;
    this.instance = new MediaPipeFaceMesh({ maxFaces: 1, refineLandmarks: true });
    await this.instance.initialize();
  }

  static async process(frameUri: string): Promise<FaceLandmarks | null> {
    if (!this.instance) throw new Error('FaceMesh not initialized.');
    const result = await this.instance.detect(frameUri);
    if (!result || !result.faces?.length) return null;
    const mesh: Point[] = result.faces[0].landmarks.map((p: any) => ({
      x: p.x, y: p.y, z: p.z,
    }));
    return {
      mesh,
      leftEye: LandmarkIdx.leftEye.map((i) => mesh[i]),
      rightEye: LandmarkIdx.rightEye.map((i) => mesh[i]),
      mouth: [mesh[LandmarkIdx.upperLip], mesh[LandmarkIdx.lowerLip],
              mesh[LandmarkIdx.mouthCorners[0]], mesh[LandmarkIdx.mouthCorners[1]]],
      nose: mesh[LandmarkIdx.noseTip],
    };
  }

  // ─── Eye Aspect Ratio (EAR) for blink detection ──────────
  static eyeAspectRatio(eye: Point[]): number {
    if (eye.length < 6) return 1;
    const dist = (a: Point, b: Point) =>
      Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    const A = dist(eye[1], eye[5]);
    const B = dist(eye[2], eye[4]);
    const C = dist(eye[0], eye[3]);
    return (A + B) / (2 * C);
  }

  // ─── Mouth Aspect Ratio (MAR) for smile detection ────────
  static mouthAspectRatio(mouth: Point[]): number {
    if (mouth.length < 4) return 0;
    const dist = (a: Point, b: Point) =>
      Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    const opening = dist(mouth[0], mouth[1]);
    const width = dist(mouth[2], mouth[3]);
    return width === 0 ? 0 : width / (opening + 1e-6);
  }

  /**
   * Estimate head yaw (left/right rotation) from facial symmetry.
   * Returns degrees: -90 (left) to +90 (right).
   */
  static estimateYaw(landmarks: FaceLandmarks): number {
    if (!landmarks.mesh) return 0;
    const left = landmarks.mesh[LandmarkIdx.leftCheek];
    const right = landmarks.mesh[LandmarkIdx.rightCheek];
    const nose = landmarks.nose;
    const total = right.x - left.x;
    if (total === 0) return 0;
    const ratio = (nose.x - left.x) / total; // 0.5 = centered
    return (ratio - 0.5) * 180;
  }
}
