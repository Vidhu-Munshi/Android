#!/usr/bin/env bash
# fetch-models.sh — pull open-source TFLite models into src/assets/models/
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p src/assets/models

echo "▶ Downloading BlazeFace (short-range, float16) …"
curl -L -o src/assets/models/blazeface.tflite \
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"

echo "▶ MobileFaceNet (INT8) — placeholder URL; replace with your converted model"
# Example: convert from sirius-ai/MobileFaceNet_TF then quantize via TFLite converter
# curl -L -o src/assets/models/mobilefacenet_quant.tflite "<YOUR_URL>"

echo "▶ Silent-Face-Anti-Spoofing (INT8) — placeholder URL"
# curl -L -o src/assets/models/minivision_antispoof.tflite "<YOUR_URL>"

echo "✅ Done. Verify sizes:"
ls -lh src/assets/models/
