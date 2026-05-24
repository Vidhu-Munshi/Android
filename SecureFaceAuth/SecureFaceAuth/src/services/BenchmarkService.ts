/**
 * BenchmarkService — collect runtime performance metrics and export them.
 */
import DeviceInfo from 'react-native-device-info';
import RNFS from 'react-native-fs';
import type { BenchmarkMetrics } from '@types/index';

interface BenchmarkRun extends BenchmarkMetrics {
  timestamp: number;
  device: string;
  os: string;
  appVersion: string;
}

class BenchmarkService {
  private samples: BenchmarkRun[] = [];

  async record(partial: Partial<BenchmarkMetrics> & {
    faceDetectionMs: number;
    recognitionMs: number;
    livenessMs: number;
    totalAuthMs: number;
  }): Promise<void> {
    const run: BenchmarkRun = {
      faceDetectionMs: partial.faceDetectionMs,
      recognitionMs: partial.recognitionMs,
      livenessMs: partial.livenessMs,
      totalAuthMs: partial.totalAuthMs,
      cpuPercent: partial.cpuPercent ?? -1,
      ramMb: partial.ramMb ?? await this.getRamMb(),
      modelSizeMb: partial.modelSizeMb ?? 16.8,
      accuracy: partial.accuracy ?? -1,
      far: partial.far ?? -1,
      frr: partial.frr ?? -1,
      precision: partial.precision ?? -1,
      recall: partial.recall ?? -1,
      f1: partial.f1 ?? -1,
      timestamp: Date.now(),
      device: await DeviceInfo.getModel(),
      os: `${DeviceInfo.getSystemName()} ${DeviceInfo.getSystemVersion()}`,
      appVersion: DeviceInfo.getVersion(),
    };
    this.samples.push(run);
  }

  private async getRamMb(): Promise<number> {
    try {
      const used = await DeviceInfo.getUsedMemory();
      return Math.round(used / (1024 * 1024));
    } catch { return -1; }
  }

  getAggregate(): BenchmarkMetrics | null {
    if (this.samples.length === 0) return null;
    const avg = (key: keyof BenchmarkMetrics) =>
      this.samples.reduce((s, r) => s + (r[key] as number), 0) / this.samples.length;
    return {
      faceDetectionMs: avg('faceDetectionMs'),
      recognitionMs: avg('recognitionMs'),
      livenessMs: avg('livenessMs'),
      totalAuthMs: avg('totalAuthMs'),
      cpuPercent: avg('cpuPercent'),
      ramMb: avg('ramMb'),
      modelSizeMb: this.samples[0].modelSizeMb,
      accuracy: avg('accuracy'),
      far: avg('far'),
      frr: avg('frr'),
      precision: avg('precision'),
      recall: avg('recall'),
      f1: avg('f1'),
    };
  }

  async exportToFile(): Promise<string> {
    const path = `${RNFS.DocumentDirectoryPath}/benchmark_${Date.now()}.json`;
    await RNFS.writeFile(path, JSON.stringify({
      device: await DeviceInfo.getModel(),
      samples: this.samples,
      aggregate: this.getAggregate(),
    }, null, 2), 'utf8');
    return path;
  }

  clear(): void { this.samples = []; }
}

export default new BenchmarkService();
