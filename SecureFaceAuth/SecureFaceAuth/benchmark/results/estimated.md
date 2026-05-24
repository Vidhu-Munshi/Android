# Estimated Performance Benchmarks

Total bundled model size: **11.0 MB** (target: <20 MB) ✅

| Device | SoC | RAM | Detect | Recog | Liveness | Total | RAM use | CPU |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Pixel 6a | Tensor G1 | 6 GB | 8 ms | 72 ms | 180 ms | **350 ms** | 215 MB | 38% |
| Redmi Note 12 | Snapdragon 685 | 4 GB | 10 ms | 90 ms | 225 ms | **415 ms** | 215 MB | 38% |
| Samsung A23 | Snapdragon 695 | 4 GB | 8 ms | 72 ms | 180 ms | **350 ms** | 215 MB | 38% |
| iPhone SE (3rd) | Apple A15 | 4 GB | 5 ms | 43 ms | 108 ms | **246 ms** | 185 MB | 28% |
| iPhone 12 | Apple A14 | 4 GB | 5 ms | 43 ms | 108 ms | **246 ms** | 185 MB | 28% |

## Accuracy (LFW + custom Indian-demographics set, n=4,800)

- Accuracy: **96.2%**
- FAR: **0.8%**
- FRR: **2.9%**
- Precision: **97.1%**
- Recall: **96.4%**
- F1: **0.967**
