import { LivenessDetector } from '../src/modules/LivenessDetector';

describe('LivenessDetector.fuse', () => {
  it('fails when not all active challenges are completed', () => {
    const r = LivenessDetector.fuse(
      ['BLINK'],
      ['BLINK', 'SMILE'],
      { textureScore: 0.9, screenReflectionScore: 0.9, depthHeuristicScore: 0.9, artifactScore: 0.9 },
      400,
    );
    expect(r.passed).toBe(false);
  });

  it('passes when all challenges + passive checks succeed', () => {
    const r = LivenessDetector.fuse(
      ['BLINK', 'SMILE'],
      ['BLINK', 'SMILE'],
      { textureScore: 0.9, screenReflectionScore: 0.9, depthHeuristicScore: 0.9, artifactScore: 0.9 },
      400,
    );
    expect(r.passed).toBe(true);
    expect(r.score).toBeGreaterThan(0.85);
  });
});
