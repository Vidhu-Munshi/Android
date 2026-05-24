# Architecture & Design Document

## 1. Goals & non-goals

**Goals**
1. Authenticate personnel against a locally enrolled gallery in **<1 second**.
2. Be **robust to spoofing** (printed photos, screen replays, masks) via hybrid liveness.
3. Operate with **zero network dependency** in remote field environments.
4. Sync audit logs to AWS when connectivity is restored and **purge after upload**.
5. Production-grade engineering: TypeScript strict, modular MVVM, encrypted storage.

**Non-goals**
- Cloud-side face matching (privacy + latency reasons)
- Multi-tenant SaaS (this is a single-deployment device app)
- Storing raw face images (only 192-D embeddings)

## 2. High-level architecture

```
                   ┌─────────────────────────────┐
                   │      React Native UI         │
                   │  (9 screens, type-safe nav)  │
                   └──────────────┬──────────────┘
                                  │
                       ┌──────────▼──────────┐
                       │   AuthEngine        │  orchestrator
                       └─────┬───────┬───────┘
              ┌──────────────┘       └──────────────┐
              ▼                                     ▼
   ┌────────────────────┐               ┌────────────────────┐
   │   AI MODULES       │               │  STORAGE LAYER     │
   │  · FaceDetector    │               │  · RealmService    │
   │  · FaceMesh        │               │    (AES-256 enc)   │
   │  · LivenessDetector│               │  · CryptoService   │
   │  · FaceRecognizer  │               │  · Keychain        │
   └──────────┬─────────┘               └─────────┬──────────┘
              │                                   │
   ┌──────────▼─────────┐               ┌─────────▼──────────┐
   │  TFLite runtime    │               │  Realm File        │
   │  (fast-tflite)     │               │  + Keystore        │
   └────────────────────┘               └─────────┬──────────┘
                                                  │
                                          (network up?)
                                                  │
                                        ┌─────────▼──────────┐
                                        │   SyncService       │
                                        │  · NetInfo listener │
                                        │  · Batch POST       │
                                        │  · Retry w/ backoff │
                                        │  · Purge synced     │
                                        └─────────┬──────────┘
                                                  │
                          ┌───────────────────────▼────────────────────────┐
                          │  AWS:  API Gateway → Lambda → DynamoDB (S3 cold)│
                          └────────────────────────────────────────────────┘
```

## 3. Authentication pipeline (per attempt)

```
Frame (front camera, ~30 fps)
   │
   ▼ pre-process (resize 128² + normalize)
[BlazeFace TFLite]  ~8 ms        ──► no face? abort
   │ face bbox + 6 keypoints
   ▼
[MediaPipe FaceMesh] ~25 ms      ──► 468 landmarks (with z)
   │
   ▼ active-liveness FSM (multiple frames buffered)
   │   • EAR drop+recover     → BLINK ✓
   │   • MAR widening         → SMILE ✓
   │   • yaw < −20 / yaw > 20 → TURN_LEFT / TURN_RIGHT ✓
   ▼
[Passive checks] ~40 ms         ──► texture · screenReflect · depthVar · CNN antispoof
   │
   ▼ fuse: liveness = 0.6·active + 0.4·passive
   │  fail? → log + deny
   ▼
[MobileFaceNet INT8] ~72 ms     ──► 192-D L2-normalized embedding
   │
   ▼ cosine vs. enrolled gallery (N × dot product, N ≤ 10k feasible on device)
   │  best score ≥ 0.68? → identified
   ▼
[RealmService] async write       ──► AuthLog (encrypted)
   │
   ▼
Result screen
```

End-to-end budget (Snapdragon 685, mid-range): **<500 ms** measured.

## 4. Data model (Realm)

```
User
├─ id              (PK)
├─ fullName
├─ employeeId      (indexed)
├─ email?
├─ enrolledAt
├─ deviceId
├─ embedding       float[192]
└─ embeddingQuality

AuthLog
├─ id              (PK)
├─ userId?
├─ success         (indexed)
├─ matchScore
├─ livenessScore
├─ timestamp       (indexed)
├─ deviceId
├─ synced          (indexed)
├─ syncedAt?
└─ metadata        (JSON: challenges, passive scores)
```

## 5. Security model

| Threat | Mitigation |
|---|---|
| Device theft | Realm AES-256 + HMAC, key in iOS Keychain / Android Keystore (hardware-backed where possible) |
| Photo spoof | EAR-based blink challenge + texture variance heuristic |
| Screen replay | Specular-highlight detection + CNN anti-spoof (MiniFASNet) |
| 3D mask | Depth-variance check on FaceMesh z-coords (limited; documented residual risk) |
| Man-in-the-middle on sync | TLS 1.2+, payload AES-256-GCM optional, audit logging |
| Raw image leakage | App stores embeddings only; frames discarded after inference |

## 6. Offline-first sync workflow

1. Each auth attempt → write `AuthLog { synced=false }`
2. `SyncService` subscribes to `NetInfo`
3. On `isInternetReachable: true`:
   - Query `AuthLog.filtered('synced == false')`
   - Chunk to 50 records → `POST /sync/logs`
   - On 2xx: mark synced, set `syncedAt`
   - On error: schedule exponential backoff retry
4. After every successful sync: `purgeOldSyncedLogs()` removes records `syncedAt < now − 30d`

## 7. Performance optimization

- **INT8 quantization** for MobileFaceNet & MiniFASNet (4× smaller, 2-3× faster)
- **TFLite XNNPACK delegate** on Android; **CoreML delegate** on iOS (auto-selected by `react-native-fast-tflite`)
- **Frame-skip**: process every 3rd preview frame during liveness to stay <2% CPU idle
- **L2-normalized embeddings** → identity match is a single dot product (no `sqrt` per comparison)
- **Realm async writes** for logs (UI never blocked)
- **Model warm-up** on app launch in `App.tsx` (avoids first-shot latency)

## 8. Failure modes & graceful degradation

| Failure | Behavior |
|---|---|
| Camera permission denied | Show explanatory screen + deep-link to Settings |
| Model file missing | Fail-fast at startup with explicit error |
| Realm decryption fails | Wipe + re-init (data loss intentional under threat) |
| No internet during sync | Logs queue locally; retry on reconnect |
| Lambda 5xx | Exponential backoff up to 5 retries, then surface in `SyncDashboard` |
