/**
 * Shared TypeScript types and interfaces.
 * Single source of truth for all domain models.
 */

export interface User {
  id: string;
  fullName: string;
  employeeId: string;
  email?: string;
  enrolledAt: number;
  deviceId: string;
}

export interface FaceEmbedding {
  /** 192-dim float vector produced by MobileFaceNet */
  vector: number[];
  /** Quality score 0-1 */
  quality: number;
  createdAt: number;
}

export interface FaceDetectionResult {
  bounds: { x: number; y: number; width: number; height: number };
  landmarks: FaceLandmarks;
  confidence: number;
  rotation: { yaw: number; pitch: number; roll: number };
}

export interface FaceLandmarks {
  leftEye: Point[];
  rightEye: Point[];
  mouth: Point[];
  nose: Point;
  leftEar?: Point;
  rightEar?: Point;
  /** Full FaceMesh (468 points) when available */
  mesh?: Point[];
}

export interface Point {
  x: number;
  y: number;
  z?: number;
}

export type LivenessChallenge =
  | 'BLINK'
  | 'SMILE'
  | 'TURN_LEFT'
  | 'TURN_RIGHT'
  | 'NOD';

export interface LivenessResult {
  passed: boolean;
  score: number;
  challengesCompleted: LivenessChallenge[];
  passiveChecks: PassiveLivenessChecks;
  durationMs: number;
}

export interface PassiveLivenessChecks {
  textureScore: number;       // 0-1, higher = real skin texture
  screenReflectionScore: number; // 0-1, higher = real (no screen detected)
  depthHeuristicScore: number;   // 0-1, higher = real 3D
  artifactScore: number;         // 0-1, higher = no compression artifacts
}

export interface AuthenticationResult {
  success: boolean;
  userId?: string;
  matchScore: number;
  livenessScore: number;
  timestamp: number;
  deviceId: string;
  durationMs: number;
  reason?: string;
}

export interface AuthLog {
  id: string;
  userId?: string;
  success: boolean;
  matchScore: number;
  livenessScore: number;
  timestamp: number;
  deviceId: string;
  synced: boolean;
  syncedAt?: number;
  metadata?: string; // JSON
}

export interface SyncStatus {
  pendingCount: number;
  lastSyncAt?: number;
  isOnline: boolean;
  isSyncing: boolean;
  lastError?: string;
}

export interface BenchmarkMetrics {
  faceDetectionMs: number;
  recognitionMs: number;
  livenessMs: number;
  totalAuthMs: number;
  cpuPercent: number;
  ramMb: number;
  modelSizeMb: number;
  accuracy: number;
  far: number;
  frr: number;
  precision: number;
  recall: number;
  f1: number;
}
