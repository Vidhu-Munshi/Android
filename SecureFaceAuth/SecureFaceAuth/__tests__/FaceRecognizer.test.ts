import { FaceRecognizer } from '../src/modules/FaceRecognizer';

describe('FaceRecognizer cosine similarity', () => {
  it('returns 1.0 for identical normalized vectors', () => {
    const v = Array(192).fill(0).map((_, i) => (i % 3 === 0 ? 1 : 0));
    const norm = Math.sqrt(v.reduce((a, b) => a + b * b, 0));
    const n = v.map((x) => x / norm);
    expect(FaceRecognizer.similarity(n, n)).toBeCloseTo(1, 5);
  });

  it('returns 0 for orthogonal vectors', () => {
    const a = Array(192).fill(0); a[0] = 1;
    const b = Array(192).fill(0); b[1] = 1;
    expect(FaceRecognizer.similarity(a, b)).toBe(0);
  });

  it('returns null when no gallery match exceeds threshold', () => {
    const probe = Array(192).fill(0); probe[0] = 1;
    const gallery = [{ id: 'u1', embedding: Array(192).fill(0).map((_, i) => i === 1 ? 1 : 0) }];
    expect(FaceRecognizer.identify(probe, gallery)).toBeNull();
  });
});
