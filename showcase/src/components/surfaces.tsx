"use client";

// Six scripted copies of real ModelOps panels. Nothing here calls a server: each panel replays values recorded from the
// demo workspace (src/data/demo.ts) on a loop, driven by `t` (seconds since the panel came into view).
import { Check, FileArchive, Sparkles, Upload } from "lucide-react";
import { getClassColor } from "@/lib/colors";
import { shade } from "@/lib/shade";
import { DATASET, epochs, evaluation, GROUND_TRUTH, IMAGE, INFERENCE, PREDICTIONS } from "@/data/demo";
import { Card, Eyebrow, prog } from "./ui";

const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

/** Image with boxes in image pixels, scaled to the rendered width. */
function Picture({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-neutral-900 ${className}`} style={{ aspectRatio: `${IMAGE.width} / ${IMAGE.height}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={IMAGE.src} alt="Street with a bus, cyclists and pedestrians" className="absolute inset-0 h-full w-full object-cover" />
      <svg viewBox={`0 0 ${IMAGE.width} ${IMAGE.height}`} className="absolute inset-0 h-full w-full">{children}</svg>
    </div>
  );
}

function BoxMark({ cls, box, k = 1, dashed = false, tag }: { cls: string; box: readonly number[]; k?: number; dashed?: boolean; tag?: string }) {
  const c = getClassColor(cls);
  const [x, y, w, h] = box;
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 1.4)}>
      <rect x={x} y={y} width={w * k} height={h * k} fill={c.fill} stroke={c.border} strokeWidth={2} strokeDasharray={dashed ? "6 4" : undefined} rx={2} />
      {k > 0.95 ? (
        <g transform={`translate(${x},${y >= 22 ? y - 20 : y + 2})`}>
          <rect width={(tag ?? cls).length * 7 + 12} height={18} rx={4} fill={c.border} />
          <text x={6} y={13} fontSize={11} fontWeight={700} fill="#fff" fontFamily="var(--font-sans)">{tag ?? cls}</text>
        </g>
      ) : null}
    </g>
  );
}

const asBox = (p: { x: number; y: number; w: number; h: number }) => [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h] as const;
const BEST = evaluation.headline.optimal_confidence_threshold;

// ---------- 1. Data ----------
export function DataSurface({ t }: { t: number }) {
  const files = Math.round(DATASET.images * prog(t, 0.6, 4.2));
  const split = prog(t, 4.6, 6.2);
  const { train, val, test } = DATASET.splits;
  return (
    <div className="grid h-full grid-cols-5 gap-4">
      <div className="col-span-3 flex flex-col gap-4">
        <Card className="flex flex-1 flex-col items-center justify-center border-dashed bg-[#FAF8F5]">
          <Upload className="h-6 w-6 text-neutral-500" />
          <div className="mt-2 text-sm font-semibold text-neutral-800">Drop images or ZIP archives here</div>
          <div className="mt-1 text-xs text-neutral-500">COCO JSON · YOLO TXT · Pascal VOC · class folders · mask folders</div>
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs" style={{ opacity: prog(t, 0.2, 0.6) }}>
            <FileArchive className="h-3.5 w-3.5" /> traffic-cameras.zip
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between"><Eyebrow>Queued files</Eyebrow><span className="text-xs font-semibold tabular-nums text-neutral-900">{files} / {DATASET.images}</span></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-neutral-900" style={{ width: `${(files / DATASET.images) * 100}%` }} /></div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Array.from({ length: Math.min(8, Math.ceil(files / 20)) }, (_, i) => (
              <span key={i} className="animate-in rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10px] text-neutral-600">traffic_{String(i * 20 + 1).padStart(4, "0")}.jpg</span>
            ))}
          </div>
        </Card>
      </div>
      <div className="col-span-2 flex flex-col gap-4">
        {[["Total images", DATASET.images], ["Annotations", DATASET.boxes], ["Classes", DATASET.classes.length]].map(([label, v], i) => (
          <Card key={label as string} className="py-3" >
            <Eyebrow>{label}</Eyebrow>
            <div className="mt-1 text-2xl font-bold tabular-nums">{Math.round((v as number) * prog(t, 4.2 + i * 0.2, 5.4 + i * 0.2))}</div>
          </Card>
        ))}
        <Card>
          <Eyebrow>Splits</Eyebrow>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-neutral-100">
            <div className="bg-neutral-900" style={{ width: `${(train / 160) * 100 * split}%` }} />
            <div className="bg-neutral-500" style={{ width: `${(val / 160) * 100 * split}%` }} />
            <div className="bg-neutral-300" style={{ width: `${(test / 160) * 100 * split}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-medium text-neutral-600"><span>train {train}</span><span>val {val}</span><span>test {test}</span></div>
        </Card>
      </div>
    </div>
  );
}

// ---------- 2. Label ----------
export function LabelSurface({ t }: { t: number }) {
  const drawn = GROUND_TRUTH[0];
  const drafts = PREDICTIONS.filter((p) => p.conf >= BEST && !(p.cls === "bus" && p.conf === 0.6139));
  const verified = t > 8.2;
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_200px] gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-lg bg-neutral-900 px-2.5 py-1 font-semibold text-white">Draw box · W</span>
          <span className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold transition ${t > 3.6 ? "border-neutral-900 bg-white text-neutral-900" : "border-[#E5E5E5] text-neutral-500"}`}><Sparkles className="h-3.5 w-3.5" /> AI Assist</span>
          <span className={`ml-auto flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${verified ? "bg-emerald-600 text-white" : "border border-[#E5E5E5] text-neutral-600"}`}><Check className="h-3.5 w-3.5" /> {verified ? "Verified" : "Verify · E"}</span>
        </div>
        <Picture>
          <BoxMark cls={drawn.cls} box={drawn.box} k={prog(t, 0.8, 2.6)} />
          {drafts.map((p, i) => { const c = fixed(p, t); return <BoxMark key={i} cls={c} box={asBox(p)} k={prog(t, 4.2 + i * 0.5, 4.9 + i * 0.5)} dashed={!verified} tag={verified || c !== p.cls ? c : `${p.cls} ${Math.round(p.conf * 100)}%`} />; })}
        </Picture>
      </div>
      <Card className="flex flex-col gap-2 text-xs">
        <Eyebrow>Annotations</Eyebrow>
        {t > 2.6 ? <Row cls={drawn.cls} note="drawn" /> : null}
        {drafts.map((p, i) => { const c = fixed(p, t); return t > 4.9 + i * 0.5 ? <Row key={i} cls={c} note={verified ? "verified" : c !== p.cls ? "corrected" : `AI ${Math.round(p.conf * 100)}%`} /> : null; })}
        <div className="mt-auto rounded-lg bg-neutral-50 p-2 text-[11px] leading-relaxed text-neutral-500">AI Assist drafts with a trained run at its best threshold ({BEST}). Fix what is wrong, then verify.</div>
      </Card>
    </div>
  );
}
/** The run's 79 % "bus" on the right is a car in the ground truth: the user corrects it before verifying. */
const fixed = (p: { cls: string; x: number }, t: number) => (p.cls === "bus" && p.x > 500 && t > 6.8 ? "car" : p.cls);
function Row({ cls, note }: { cls: string; note: string }) {
  return (
    <div className="animate-in flex items-center gap-2 rounded-lg border border-[#EEEEEE] px-2 py-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: getClassColor(cls).border }} />
      <span className="font-semibold text-neutral-800">{cls}</span>
      <span className="ml-auto text-[10px] text-neutral-500">{note}</span>
    </div>
  );
}

// ---------- 3. Version ----------
export function VersionSurface({ t }: { t: number }) {
  const s = prog(t, 0.8, 2.4);
  const done = t > 5.2;
  const { train, val, test } = DATASET.splits;
  return (
    <div className="grid h-full grid-cols-5 gap-4">
      <div className="col-span-3 flex flex-col gap-4">
        <Card>
          <Eyebrow>Source</Eyebrow>
          <div className="mt-1 text-sm font-semibold">{DATASET.name} · {DATASET.images} images</div>
        </Card>
        <Card>
          <Eyebrow>Train / validation / test split</Eyebrow>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-neutral-100">
            <div className="bg-neutral-900" style={{ width: `${(train / 160) * 100 * s}%` }} />
            <div className="bg-neutral-500" style={{ width: `${(val / 160) * 100 * s}%` }} />
            <div className="bg-neutral-300" style={{ width: `${(test / 160) * 100 * s}%` }} />
          </div>
          <div className="mt-2 grid grid-cols-3 text-center text-xs"><span>Train <b>{train}</b></span><span>Valid <b>{val}</b></span><span>Test <b>{test}</b></span></div>
        </Card>
        <Card>
          <Eyebrow>Preprocessing</Eyebrow>
          <div className="mt-2 flex gap-2 text-xs">
            <span className="rounded-lg border border-[#E5E5E5] px-2.5 py-1" style={{ opacity: prog(t, 2.4, 3) }}>Auto-orient</span>
            <span className="rounded-lg border border-[#E5E5E5] px-2.5 py-1" style={{ opacity: prog(t, 2.8, 3.4) }}>Resize {DATASET.size} × {DATASET.size} px</span>
          </div>
        </Card>
        <button className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${t > 4.2 && !done ? "scale-[0.98] bg-neutral-800" : "bg-neutral-900"}`}>{done ? "Version generated" : "Generate Dataset Version"}</button>
      </div>
      <div className="col-span-2 flex flex-col gap-4">
        <Card className={`transition-opacity duration-300 ${done ? "opacity-100" : "opacity-30"}`}>
          <div className="flex items-center justify-between"><Eyebrow>Version 1</Eyebrow>{done ? <span className="animate-in rounded-md bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white">FROZEN</span> : null}</div>
          <div className="mt-1 text-xl font-bold">{DATASET.version}</div>
          <div className="mt-2 text-xs leading-relaxed text-neutral-600">Splits and preprocessing are fixed with the images. Every run trained on it can be traced back to exactly this data.</div>
        </Card>
        <Card className="text-xs leading-relaxed text-neutral-600">
          <Eyebrow>Alias</Eyebrow>
          <div className="mt-1 font-mono text-[11px] text-neutral-800">northwind-vision/traffic-cameras/1</div>
        </Card>
      </div>
    </div>
  );
}

// ---------- 4. Train ----------
const W = 520, Hc = 150;
function Curve({ values, n, max, min = 0, label }: { values: number[]; n: number; max: number; min?: number; label: string }) {
  const pts = values.slice(0, Math.max(1, n)).map((v, i) => `${(i / (values.length - 1)) * W},${Hc - ((v - min) / (max - min)) * Hc}`).join(" ");
  return (
    <Card className="flex-1">
      <div className="flex items-center justify-between"><Eyebrow>{label}</Eyebrow><span className="text-xs font-semibold tabular-nums">{values[Math.max(0, n - 1)].toFixed(3)}</span></div>
      <svg viewBox={`0 0 ${W} ${Hc}`} className="mt-2 h-32 w-full overflow-visible" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={Hc * g} y2={Hc * g} stroke="#F0F0F0" />)}
        <polyline points={pts} fill="none" stroke="#171717" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
    </Card>
  );
}
export function TrainSurface({ t }: { t: number }) {
  const n = Math.max(1, Math.round(epochs.length * prog(t, 0.5, 8)));
  const e = epochs[n - 1];
  const loss = epochs.map((x) => x.loss);
  const map = epochs.map((x) => x.mAP_50);
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs font-semibold text-neutral-800">traffic-cameras-v1-dfine-n-a99db414</span>
        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${n < epochs.length ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{n < epochs.length ? "RUNNING" : "COMPLETED"}</span>
        <span className="ml-auto rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-medium">gpu-worker-1:gpu0</span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {[["Epoch", `${n} / ${epochs.length}`], ["GPU load", `${e.gpu_util_pct}%`], ["VRAM", `${(e.vram_used_mb / 1024).toFixed(1)} GB`], ["GPU temp", `${e.gpu_temp_c} °C`]].map(([k, v]) => (
          <Card key={k} className="py-3"><Eyebrow>{k}</Eyebrow><div className="mt-1 text-lg font-bold tabular-nums">{v}</div></Card>
        ))}
      </div>
      <div className="flex flex-1 gap-4">
        <Curve values={loss} n={n} max={Math.max(...loss)} min={Math.min(...loss) * 0.9} label="Loss" />
        <Curve values={map} n={n} max={1} label="mAP@50 per epoch (raw)" />
      </div>
      <div className="text-[11px] text-neutral-500">Live over server-sent events, one point per epoch. Per-epoch values are the trainer&apos;s raw output, before NMS; the evaluation scores the saved model.</div>
    </div>
  );
}

// ---------- 5. Evaluate ----------
export function EvalSurface({ t }: { t: number }) {
  const h = evaluation.headline;
  const sweep = evaluation.sweep;
  const k = prog(t, 0.3, 1.6);
  // Slider: sweeps the confidence range, then settles on the best F1 threshold.
  const pos = t < 2 ? 0 : t < 6 ? (t - 2) / 4 : 1;
  const target = t < 6 ? 0.05 + pos * 0.9 : BEST;
  const row = sweep.reduce((a, b) => (Math.abs(b.confidence - target) < Math.abs(a.confidence - target) ? b : a));
  const m = evaluation.matrix;
  const max = Math.max(...m.matrix.flat());
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid grid-cols-4 gap-3">
        {[["mAP@50", h.map_50], ["mAP@50:95", h.map_50_95], ["Precision", h.precision], ["Recall", h.recall]].map(([label, v]) => (
          <Card key={label as string} className="py-3"><Eyebrow>{label}</Eyebrow><div className="mt-1 text-2xl font-bold tabular-nums">{pct((v as number) * k)}</div></Card>
        ))}
      </div>
      <Card>
        <div className="flex items-center gap-4 text-xs">
          <Eyebrow>Confidence threshold</Eyebrow>
          <div className="relative h-1.5 flex-1 rounded-full bg-neutral-200">
            <div className="absolute inset-y-0 left-0 rounded-full bg-neutral-900" style={{ width: `${((row.confidence - 0.05) / 0.9) * 100}%` }} />
            <div className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neutral-900 bg-white" style={{ left: `${((row.confidence - 0.05) / 0.9) * 100}%` }} />
          </div>
          <span className="w-10 text-right font-bold tabular-nums">{row.confidence.toFixed(2)}</span>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-2 text-center text-[11px]">
          {[["TP", row.tp], ["FP", row.fp], ["FN", row.fn], ["Precision", pct(row.precision)], ["Recall", pct(row.recall)], ["F1", pct(row.f1)]].map(([kk, v]) => (
            <div key={kk as string} className="rounded-lg bg-neutral-50 py-1.5"><div className="text-neutral-500">{kk}</div><div className="font-bold tabular-nums">{v}</div></div>
          ))}
        </div>
      </Card>
      <Card className="flex-1 overflow-hidden">
        <Eyebrow>Confusion matrix · stored counts at {m.threshold}</Eyebrow>
        <table className="mt-2 w-full table-fixed text-center text-[11px]">
          <thead><tr><th className="w-24 text-left font-normal text-neutral-400">True \ Pred</th>{m.labels.map((l) => <th key={l} className="truncate font-bold text-neutral-700">{l}</th>)}</tr></thead>
          <tbody>
            {m.matrix.map((r, i) => (
              <tr key={i}><td className="truncate py-0.5 text-left font-bold text-neutral-800">{m.labels[i]}</td>
                {r.map((v, j) => <td key={j} className="p-1" style={{ ...shade(((v / max) * prog(t, 0.6 + (i + j) * 0.05, 1.6 + (i + j) * 0.05))) }}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------- 6. Deploy ----------
export function DeploySurface({ t }: { t: number }) {
  // Threshold walks from 0.25 (the API default) to the run's best, 0.55: weaker boxes drop out.
  const th = 0.25 + (BEST - 0.25) * prog(t, 2.5, 6.5);
  const shown = PREDICTIONS.filter((p) => p.conf >= th);
  return (
    <div className="grid h-full grid-cols-5 gap-4">
      <div className="col-span-3 flex flex-col gap-3">
        <Picture>
          {PREDICTIONS.map((p, i) => <BoxMark key={i} cls={p.cls} box={asBox(p)} k={p.conf >= th ? prog(t, 0.4 + i * 0.12, 1 + i * 0.12) : 0} tag={`${p.cls} ${Math.round(p.conf * 100)}%`} />)}
        </Picture>
        <Card className="flex items-center gap-4 py-3 text-xs">
          <Eyebrow>Confidence</Eyebrow>
          <div className="relative h-1.5 flex-1 rounded-full bg-neutral-200"><div className="absolute inset-y-0 left-0 rounded-full bg-neutral-900" style={{ width: `${th * 100}%` }} /></div>
          <span className="w-10 text-right font-bold tabular-nums">{th.toFixed(2)}</span>
        </Card>
      </div>
      <div className="col-span-2 flex flex-col gap-3">
        <Card className="text-xs">
          <div className="flex items-center justify-between"><Eyebrow>Detections found ({shown.length})</Eyebrow><span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">{INFERENCE.ms.toFixed(0)} ms</span></div>
          <div className="mt-2 flex flex-col gap-1">
            {shown.map((p, i) => (
              <div key={`${p.cls}${p.conf}`} className="flex items-center gap-2 rounded-lg border border-[#EEEEEE] px-2 py-1">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getClassColor(p.cls).border }} />
                <span className="font-semibold">{p.cls}</span><span className="ml-auto tabular-nums text-neutral-500">{p.conf.toFixed(4)}</span>
              </div>
            ))}
          </div>
        </Card>
        <div className="flex-1 overflow-hidden rounded-2xl bg-neutral-900 p-3 font-mono text-[10.5px] leading-relaxed text-neutral-100">
          <div className="mb-1 text-[9px] font-bold uppercase tracking-wider text-neutral-500">API response JSON</div>
          {`{\n  "predictions": [\n    { "class": "${shown[0]?.cls}", "confidence": ${shown[0]?.conf},\n      "x": ${shown[0]?.x}, "y": ${shown[0]?.y} },\n    ...\n  ],\n  "runtime_provider": "${INFERENCE.runtime}"\n}`}
        </div>
      </div>
    </div>
  );
}
