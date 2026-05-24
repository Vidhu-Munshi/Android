/**
 * Reproducible on-device benchmark script.
 *
 * Usage:
 *   1. Add a debug button in Settings that calls runDeviceBenchmark()
 *   2. Result is saved to DocumentDirectory and toasted
 *   3. Pull file: `adb pull /sdcard/Android/data/com.securefaceauth/files/benchmark_*.json`
 */
import BenchmarkService from '@services/BenchmarkService';
import { FaceDetector } from '@modules/FaceDetector';
import { FaceRecognizer } from '@modules/FaceRecognizer';
import { LivenessDetector } from '@modules/LivenessDetector';

const N = 30;            // iterations
const RECOG_DIM = 112 * 112 * 3;
const DETECT_DIM = 128 * 128 * 3;
const SPOOF_DIM = 80 * 80 * 3;

function randTensor(size: number): Float32Array {
  const t = new Float32Array(size);
  for (let i = 0; i < size; i++) t[i] = Math.random() * 2 - 1;
  return t;
}

export async function runDeviceBenchmark(): Promise<void> {
  await Promise.all([FaceDetector.load(), FaceRecognizer.load(), LivenessDetector.load()]);
  BenchmarkService.clear();

  for (let i = 0; i < N; i++) {
    const det = randTensor(DETECT_DIM);
    const rec = randTensor(RECOG_DIM);
    const spf = randTensor(SPOOF_DIM);

    const t0 = Date.now();
    await FaceDetector.detect(det, 640, 480);
    const t1 = Date.now();
    await FaceRecognizer.embed(rec);
    const t2 = Date.now();
    await LivenessDetector.passiveChecks(
      { leftEye: [], rightEye: [], mouth: [], nose: { x: 0, y: 0 } },
      spf, new Uint8Array(80 * 80).fill(128), 80, 80,
    );
    const t3 = Date.now();

    await BenchmarkService.record({
      faceDetectionMs: t1 - t0,
      recognitionMs: t2 - t1,
      livenessMs: t3 - t2,
      totalAuthMs: t3 - t0,
    });
  }

  const file = await BenchmarkService.exportToFile();
  console.log('[Benchmark] saved →', file);
}
