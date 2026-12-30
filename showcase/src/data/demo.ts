// Every value the animated surfaces show, taken from the running demo workspace on 2026-12-28.
// Sources: video-studio/docs/factsheets/demo-data.md, the API (run a99db414: /events, /evaluation,
// version.infer on traffic_0158.jpg), and the COCO annotations of the Traffic Cameras dataset.
import { asset } from "@/config";
import epochs from "./run-a99db414-epochs.json";
import evaluation from "./run-a99db414-evaluation.json";

export { epochs, evaluation };

/** traffic_0158.jpg (public COCO photo), 640x427. Ground truth from test/_annotations.coco.json: [x, y, w, h]. */
export const IMAGE = { src: asset("/traffic_0158.jpg"), width: 640, height: 427 };
export const GROUND_TRUTH = [
  { cls: "bus", box: [35, 257, 248, 68] },
  { cls: "person", box: [68, 289, 72, 113] },
  { cls: "bicycle", box: [38, 342, 128, 74] },
  { cls: "car", box: [457, 280, 182, 136] },
  { cls: "person", box: [294, 270, 25, 61] },
] as const;

/** Run a99db414 (D-FINE-N, 80 epochs) on traffic_0158.jpg, API contract: x, y = centre. */
export const PREDICTIONS = [
  { cls: "person", conf: 0.8404, x: 104.68, y: 343.95, w: 75.15, h: 118.25 },
  { cls: "bus", conf: 0.7916, x: 551.09, y: 345.7, w: 177.63, h: 145.43 },
  { cls: "bicycle", conf: 0.7647, x: 102.54, y: 378.67, w: 127.35, h: 74.48 },
  { cls: "bus", conf: 0.6139, x: 142.85, y: 300.46, w: 284.22, h: 88.17 },
  { cls: "car", conf: 0.4465, x: 551.09, y: 345.7, w: 177.63, h: 145.43 },
  { cls: "person", conf: 0.4136, x: 305.81, y: 300.7, w: 25.95, h: 56.88 },
  { cls: "person", conf: 0.3914, x: 191.75, y: 295.25, w: 16.16, h: 15.27 },
  { cls: "bus", conf: 0.2984, x: 102.54, y: 378.67, w: 127.35, h: 74.48 },
] as const;
export const INFERENCE = { runtime: "onnxruntime-cpu", ms: 205.01, model: "northwind-vision/traffic-cameras/1" };

/** Traffic Cameras dataset and version 1 (fact sheet). */
export const DATASET = { name: "Traffic Cameras", images: 160, boxes: 834, splits: { train: 124, val: 22, test: 14 }, classes: ["bicycle", "bus", "car", "motorcycle", "person", "truck"], version: "v1 640", size: 640 };

/** `optivity workers` output (episode 19). */
export const WORKERS = [
  { name: "gpu-worker-1:gpu0", kind: "gpu", status: "online", busy: "idle" },
  { name: "local-cpu", kind: "cpu", status: "online", busy: "idle" },
];

/** `optivity train ...` as typed in episode 19, with its real output (trimmed with "..." as there). */
export const TRAIN_CMD = "optivity train --dataset traffic-cameras -v 1 -m n -e 5 --device gpu --no-wait";
export const TRAIN_OUT = [
  "Submitting training run for dataset='traffic-cameras', version=1, model='dfine-n', device='gpu', epochs=5...",
  "Training run finished with status: queued",
  "Model slug: northwind-vision/traffic-cameras-v1-dfine-n-932fd60a",
  "{",
  '  "id": "932fd60a-538b-4405-880b-21cd67ad49a5",',
  "  ...",
  '  "model_variant": "dfine-n",',
  '  "status": "queued",',
];

