/**
 * Application-wide configuration.
 * All thresholds are tunable via env vars at build time.
 */
export const Config = {
  app: {
    name: 'SecureFaceAuth',
    env: process.env.APP_ENV ?? 'production',
  },
  aws: {
    apiGatewayUrl: process.env.AWS_API_GATEWAY_URL ?? '',
    region: process.env.AWS_REGION ?? 'ap-south-1',
    s3Bucket: process.env.AWS_S3_BUCKET ?? '',
  },
  recognition: {
    /** Cosine-similarity threshold for face match */
    matchThreshold: Number(process.env.FACE_MATCH_THRESHOLD ?? 0.68),
    /** Minimum liveness score (0-1) to pass */
    livenessMinScore: Number(process.env.LIVENESS_MIN_SCORE ?? 0.75),
    /** Eye Aspect Ratio threshold for blink detection */
    blinkThreshold: Number(process.env.BLINK_THRESHOLD ?? 0.21),
    /** Mouth Aspect Ratio threshold for smile */
    smileThreshold: Number(process.env.SMILE_THRESHOLD ?? 0.55),
    /** Embedding dimensionality */
    embeddingDim: 192,
    /** Max consecutive frames for active liveness */
    maxLivenessFrames: 60, // ~2s @ 30fps
  },
  database: {
    schemaVersion: Number(process.env.REALM_SCHEMA_VERSION ?? 1),
    purgeAfterDays: Number(process.env.REALM_PURGE_AFTER_DAYS ?? 30),
  },
  sync: {
    retryIntervalMs: 30_000,
    maxRetries: 5,
    batchSize: 50,
  },
  models: {
    blazeFace: 'blazeface.tflite',
    mobileFaceNet: 'mobilefacenet_quant.tflite',
    antiSpoof: 'minivision_antispoof.tflite',
  },
} as const;

export type AppConfig = typeof Config;
