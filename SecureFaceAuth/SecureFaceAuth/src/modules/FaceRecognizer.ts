/**
 * FaceRecognizer — MobileFaceNet (INT8 quantized TFLite, ~5MB).
 *
 * Produces 192-D embeddings; identity match via cosine similarity.
 *
 * Performance target: <80ms / inference on Snapdragon 6-series.
 */
import { loadTensorflowModel, TensorflowModel } from 'react-native-fast-tflite';
import type { FaceEmbedding } from '@types/index';
import { Config } from '@config/index';

let model: TensorflowModel | null = null;

export class FaceRecognizer {
  static async load(): Promise<void> {
    if (model) return;
    model = await loadTensorflowModel(
      require('../assets/models/mobilefacenet_quant.tflite'),
    );
  }

  /**
   * Generate face embedding from a cropped & aligned 112×112 RGB tensor.
   * Input is expected normalized to [-1, 1].
   */
  static async embed(input: Float32Array): Promise<FaceEmbedding> {
    if (!model) throw new Error('MobileFaceNet not loaded.');
    const out = await model.run([input]);
    const vector = Array.from(out[0] as Float32Array);
    const normalized = l2Normalize(vector);
    return {
      vector: normalized,
      quality: estimateQuality(normalized),
      createdAt: Date.now(),
    };
  }

  /** Cosine similarity between two L2-normalized embeddings */
  static similarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    let dot = 0;
    for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
    return dot; // already normalized → cosine = dot product
  }

  /**
   * Find best matching enrolled user.
   * @returns { userId, score } or null if below threshold
   */
  static identify(
    probe: number[],
    gallery: Array<{ id: string; embedding: number[] }>,
  ): { userId: string; score: number } | null {
    let best: { userId: string; score: number } | null = null;
    for (const entry of gallery) {
      const s = this.similarity(probe, entry.embedding);
      if (!best || s > best.score) best = { userId: entry.id, score: s };
    }
    if (!best || best.score < Config.recognition.matchThreshold) return null;
    return best;
  }
}

function l2Normalize(v: number[]): number[] {
  let sum = 0;
  for (const x of v) sum += x * x;
  const norm = Math.sqrt(sum) || 1;
  return v.map((x) => x / norm);
}

/** Embedding quality heuristic: variance × magnitude */
function estimateQuality(v: number[]): number {
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const variance = v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length;
  return Math.min(1, variance * 50);
}
