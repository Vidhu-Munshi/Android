/**
 * FaceDetector — BlazeFace (TFLite) for ultra-fast face detection.
 *
 * Pipeline:
 *   Camera frame (RGB) → resize 128×128 → TFLite BlazeFace
 *   → boxes + 6 keypoints → return strongest face.
 *
 * Latency: ~6–12 ms on Snapdragon 7-class SoC.
 */
import { loadTensorflowModel, TensorflowModel } from 'react-native-fast-tflite';
import type { FaceDetectionResult, Point } from '@types/index';

let model: TensorflowModel | null = null;

export class FaceDetector {
  static async load(): Promise<void> {
    if (model) return;
    model = await loadTensorflowModel(require('../assets/models/blazeface.tflite'));
  }

  /**
   * Run BlazeFace inference on a pre-processed 128×128 RGB tensor.
   * @param input Float32Array of length 128*128*3 normalized to [-1, 1]
   * @param origW original frame width
   * @param origH original frame height
   */
  static async detect(
    input: Float32Array,
    origW: number,
    origH: number,
  ): Promise<FaceDetectionResult | null> {
    if (!model) throw new Error('BlazeFace not loaded. Call FaceDetector.load() first.');

    const outputs = await model.run([input]);
    // BlazeFace returns: [boxes(896×16), scores(896×1)]
    const boxes = outputs[0] as Float32Array;
    const scores = outputs[1] as Float32Array;

    // Find max-score anchor
    let bestIdx = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < scores.length; i++) {
      const s = sigmoid(scores[i]);
      if (s > bestScore) { bestScore = s; bestIdx = i; }
    }
    if (bestScore < 0.5) return null;

    const offset = bestIdx * 16;
    const cx = boxes[offset];
    const cy = boxes[offset + 1];
    const w = boxes[offset + 2];
    const h = boxes[offset + 3];

    // 6 keypoints: rightEye, leftEye, nose, mouth, rightEar, leftEar
    const kp = (i: number): Point => ({
      x: (boxes[offset + 4 + i * 2]) * origW,
      y: (boxes[offset + 5 + i * 2]) * origH,
    });

    return {
      bounds: {
        x: (cx - w / 2) * origW,
        y: (cy - h / 2) * origH,
        width: w * origW,
        height: h * origH,
      },
      landmarks: {
        rightEye: [kp(0)],
        leftEye: [kp(1)],
        nose: kp(2),
        mouth: [kp(3)],
        rightEar: kp(4),
        leftEar: kp(5),
      },
      confidence: bestScore,
      rotation: { yaw: 0, pitch: 0, roll: 0 }, // populated by FaceMesh stage
    };
  }
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}
