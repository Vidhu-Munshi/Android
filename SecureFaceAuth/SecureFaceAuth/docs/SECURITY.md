# Security Model

## Threat model

| Asset | Threats | Mitigation |
|---|---|---|
| Face embeddings (192-D) | Device theft, malware extraction | Realm AES-256, key in Keychain/Keystore |
| Auth logs | Tampering, exfiltration | Encrypted at rest; HTTPS in transit |
| TFLite models | Reverse engineering | Models are public OSS — no secret |
| User identity | Impersonation via spoofing | Hybrid liveness (active + passive + CNN) |

## Encryption at rest

- **Algorithm:** AES-256 + HMAC-SHA-256 (Realm built-in)
- **Key length:** 64 bytes (32 enc + 32 HMAC)
- **Key source:** generated client-side on first launch via secure RNG
- **Key storage:** iOS Keychain (kSecAttrAccessibleWhenUnlocked) / Android Keystore (StrongBox where supported)
- **No key escrow** — lost key = wiped data (by design)

## Encryption in transit

- TLS 1.2+ enforced by `axios` defaults
- `Config.aws.apiGatewayUrl` must be `https://`
- Optional **double encryption**: log `metadata` field can be wrapped with `CryptoService.encrypt()` (AES-256-GCM)
  before transmission for defense-in-depth

## Data minimization

- **Raw frames** are processed in memory and immediately discarded
- **Only embeddings** persist in the User table
- **No biometric raw images** are ever transmitted

## Auto-purge

- Synced `AuthLog` rows older than `REALM_PURGE_AFTER_DAYS` (default 30) are
  deleted on every successful sync cycle
- Wipe-all available in Settings (audit logged)

## Liveness residual risk

The system mitigates:
- ✅ 2D printed photos (texture + EAR + depth checks)
- ✅ Phone-screen replay (specular highlight + MiniFASNet)
- ✅ Static images (active blink/smile challenges)

Known residual risks (documented for transparency):
- ⚠️ High-end **silicone 3D masks** — only depth variance + CNN antispoof mitigate; for higher-assurance use cases, add an IR/ToF sensor (e.g., iPhone Face ID-class) or fall back to multi-factor
- ⚠️ **Deepfake video on holographic display** — out of current scope

## OWASP MASVS alignment

| Control | Status |
|---|---|
| MSTG-STORAGE-1 (sensitive data only in private storage) | ✅ |
| MSTG-STORAGE-3 (data encrypted at rest) | ✅ AES-256 |
| MSTG-CRYPTO-1 (no insecure crypto) | ✅ uses platform Keystore |
| MSTG-NETWORK-1 (TLS for all network) | ✅ |
| MSTG-AUTH-8 (biometric auth uses secure primitives) | ✅ on-device only |
| MSTG-PLATFORM-2 (no sensitive data in logs) | ✅ embeddings never logged |
