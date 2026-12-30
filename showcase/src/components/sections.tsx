"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BarChart3, Bot, Boxes, Cpu, GitBranch, LayoutGrid, Server, ShieldCheck, Terminal, Workflow } from "lucide-react";
import { drivePreview, LAUNCH_VIDEO_URL } from "@/config";
import { TRAIN_CMD, TRAIN_OUT, WORKERS } from "@/data/demo";
import { AppWindow, BookCall, FitWidth, Card, EASE, Eyebrow, Logo, Reveal, useClock } from "./ui";
import { DataSurface, DeploySurface, EvalSurface, LabelSurface, TrainSurface, VersionSurface } from "./surfaces";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E5]/80 bg-[#FAFAFA]/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-neutral-600 md:flex">
          <a href="#path" className="hover:text-neutral-900">How it works</a>
          <a href="#more" className="hover:text-neutral-900">Capabilities</a>
          <a href="#hardware" className="hover:text-neutral-900">Your hardware</a>
        </nav>
        <BookCall />
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 md:pt-28">
      <Reveal>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-xs font-semibold text-neutral-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Self-hosted computer vision platform
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight text-neutral-900 md:text-7xl">Images in. Models out. On hardware you own.</h1>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600">
          ModelOps takes a vision project from the first upload to a model you can call: labelling with AI help, frozen dataset versions, training on your own GPUs or CPUs, honest evaluation and a ready API.
        </p>
      </Reveal>
      <Reveal delay={0.15} className="mt-8 flex flex-wrap items-center gap-3">
        <BookCall size="lg" />
        <a href="#film" className="rounded-xl border border-[#E5E5E5] bg-white px-6 py-3.5 text-base font-semibold text-neutral-900 transition hover:border-neutral-300">Watch the 90 s film</a>
      </Reveal>
      <Reveal delay={0.2} className="mt-14" >
        <div id="film" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white p-2 shadow-[0_24px_60px_rgba(0,0,0,0.10)]">
          {LAUNCH_VIDEO_URL ? (
            <iframe className="aspect-video w-full rounded-xl bg-[#FAFAFA]" src={drivePreview(LAUNCH_VIDEO_URL)} title="ModelOps launch film" loading="lazy" allow="autoplay; fullscreen" allowFullScreen />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-[#FAFAFA] text-sm font-medium text-neutral-500">Film coming soon</div>
          )}
        </div>
      </Reveal>
    </section>
  );
}

const STEPS = [
  { id: "data", label: "Data", nav: "Upload & Ingest", title: "Bring any common format", body: "COCO, YOLO, Pascal VOC, class folders or mask folders, as files or a ZIP. Split folders map themselves, duplicates are skipped by hash, and the health check shows balance before you label.", C: DataSurface, loop: 9 },
  { id: "label", label: "Label", nav: "Annotate", title: "Label faster, keep control", body: "Draw a box or click an object for its outline. AI Assist drafts the rest with a model you choose; nothing counts until you fix and verify it.", C: LabelSurface, loop: 11 },
  { id: "version", label: "Version", nav: "Generate Version", title: "Freeze what you train on", body: "A version fixes the images, splits and preprocessing together. Every run points back to exactly the data it learned from.", C: VersionSurface, loop: 8 },
  { id: "train", label: "Train", nav: "Train", title: "Train on your own GPU or CPU", body: "Pick a detector, segmenter or classifier and a worker. Loss, metrics and GPU health stream in live, epoch by epoch.", C: TrainSurface, loop: 11 },
  { id: "evaluate", label: "Evaluate", nav: "Evaluation Metrics", title: "See where it is right and wrong", body: "The saved model is scored the way the API serves it: mAP, precision, recall, a confidence sweep and a confusion matrix, with the best threshold picked for you.", C: EvalSurface, loop: 9 },
  { id: "deploy", label: "Deploy", nav: "Playground", title: "Try it, then call it", body: "Test any picture in the Playground, tune the threshold, and take the same request to your code as a REST call, the Python SDK or the CLI.", C: DeploySurface, loop: 9 },
] as const;

/** The six steps as the app's segmented tabs; auto-advances while in view until the visitor picks one. */
export function Path() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const step = STEPS[i];
  const t = useClock(ref, { loop: step.loop + 0.5, reset: i });
  const inView = useInView(ref, { margin: "-120px" });
  useEffect(() => {
    if (!auto || !inView) return;
    const id = setTimeout(() => setI((x) => (x + 1) % STEPS.length), step.loop * 1000);
    return () => clearTimeout(id);
  }, [auto, inView, i, step.loop]);
  const Surface = step.C;

  return (
    <section id="path" className="scroll-mt-20 border-t border-[#E5E5E5] bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">One path, from photos to a model you can call.</h2>
        </Reveal>
        <div role="tablist" aria-label="Steps" className="mt-10 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-1">
          {STEPS.map((s, k) => (
            <button key={s.id} role="tab" aria-selected={k === i} onClick={() => { setI(k); setAuto(false); }}
              className={`relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${k === i ? "text-white" : "text-neutral-600 hover:text-neutral-900"}`}>
              {k === i ? <motion.span layoutId="step-pill" className="absolute inset-0 rounded-xl bg-neutral-900" transition={{ duration: 0.28, ease: EASE }} /> : null}
              <span className="relative">{k + 1}. {s.label}</span>
            </button>
          ))}
        </div>
        <div ref={ref} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <motion.div key={step.id} initial={{ opacity: 0, y: 4, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.22, ease: EASE }}>
            <FitWidth><AppWindow active={step.nav} title={step.nav}><Surface t={t} /></AppWindow></FitWidth>
          </motion.div>
          <motion.div key={`${step.id}-copy`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: EASE, delay: 0.05 }} className="lg:pt-6">
            <div className="text-sm font-bold text-neutral-400">{String(i + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}</div>
            <h3 className="mt-2 text-2xl font-bold tracking-tight">{step.title}</h3>
            <p className="mt-3 leading-relaxed text-neutral-600">{step.body}</p>
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full bg-neutral-900" style={{ width: `${Math.min(1, t / step.loop) * 100}%` }} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-neutral-400">Animated replay of the real app with values recorded from a demo project. No server runs behind this page.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const MORE = [
  { icon: BarChart3, title: "Benchmark Hub", body: "Score pre-trained and trained models on any dataset and version, with class remapping and leaderboards per dataset and per model." },
  { icon: Workflow, title: "Workflows", body: "Chain detectors, trackers, OCR, segmentation and vision-language blocks on a canvas; run them on an image, a video or a whole dataset." },
  { icon: Bot, title: "Vision-language models", body: "Detect, describe and fill attributes with a VLM you host. Boxes it cannot judge, such as ones too small to read, are flagged for review." },
  { icon: LayoutGrid, title: "Model Catalog", body: "Detection, segmentation and classification families in one place: D-FINE, U-Net and segmentation backbones, ResNet, Swin, ConvNeXt, DINOv3." },
  { icon: Boxes, title: "Health and search", body: "Class balance, box sizes and heatmaps per dataset, plus a search language for splits, classes, sizes and counts." },
  { icon: GitBranch, title: "Versions and milestones", body: "Mark labelling milestones, then cut immutable versions with splits, preprocessing and train-only augmentation." },
];

export function More() {
  return (
    <section id="more" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <Eyebrow>Capabilities</Eyebrow>
          <h2 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">Everything around the model, too.</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MORE.map((m, i) => (
            <Reveal key={m.title} delay={i * 0.04}>
              <Card className="h-full p-6 transition hover:border-neutral-300">
                <m.icon className="h-5 w-5 text-neutral-900" />
                <h3 className="mt-4 text-lg font-bold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{m.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** `optivity train` typed with the KokonutUI type-writer rhythm, then its real output. */
function TypedTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, { loop: 11 });
  const chars = Math.min(TRAIN_CMD.length, Math.floor(Math.max(0, t - 0.5) * 22));
  const typed = chars >= TRAIN_CMD.length;
  const lines = typed ? Math.min(TRAIN_OUT.length, Math.floor((t - 0.5 - TRAIN_CMD.length / 22 - 0.4) * 12)) : 0;
  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-[#262626] bg-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
      <div className="flex items-center gap-2 border-b border-[#262626] px-4 py-3">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-neutral-700" />)}
        <span className="ml-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Terminal</span>
      </div>
      <pre className="min-h-[260px] whitespace-pre-wrap break-all p-5 font-mono text-[12.5px] leading-relaxed text-neutral-100">
        <span className="text-neutral-500">$ </span>{TRAIN_CMD.slice(0, chars)}<span className={`inline-block h-4 w-2 translate-y-0.5 bg-neutral-100 ${typed ? "animate-pulse" : ""}`} />
        {lines > 0 ? "\n" + TRAIN_OUT.slice(0, lines).join("\n") : ""}
      </pre>
    </div>
  );
}

export function Hardware() {
  return (
    <section id="hardware" className="scroll-mt-20 border-t border-[#E5E5E5] bg-white py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2">
        <div>
          <Reveal>
            <Eyebrow>Runs where you do</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Your data never leaves your machines.</h2>
            <p className="mt-5 leading-relaxed text-neutral-600">No hosted inference, no vendor API keys. Every service runs in containers on your own servers; add GPU or CPU workers anywhere on your network and they pick up training and benchmark jobs.</p>
          </Reveal>
          <div className="mt-8 flex flex-col gap-3">
            {[[Cpu, "NVIDIA GPUs", "CUDA training and ONNX Runtime inference, one worker per GPU."], [Server, "CPU only", "Intel IPEX training, OpenVINO and ONNX Runtime inference."], [ShieldCheck, "Your workspace, your rules", "Projects, roles and API keys per workspace, with row-level isolation in the database."]].map(([Icon, title, body], i) => {
              const I = Icon as typeof Cpu;
              return (
                <Reveal key={title as string} delay={i * 0.05}>
                  <div className="flex gap-4 rounded-2xl border border-[#E5E5E5] p-4">
                    <I className="mt-0.5 h-5 w-5 shrink-0" />
                    <div><div className="font-bold">{title as string}</div><div className="mt-1 text-sm text-neutral-600">{body as string}</div></div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Reveal>
            <Card className="p-5">
              <div className="flex items-center justify-between"><Eyebrow>Workers</Eyebrow><span className="text-[11px] text-neutral-500">heartbeat</span></div>
              <div className="mt-3 flex flex-col gap-2">
                {WORKERS.map((w) => (
                  <div key={w.name} className="flex items-center gap-3 rounded-xl border border-[#EEEEEE] px-3 py-2.5 text-sm">
                    <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-40" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" /></span>
                    <span className="font-mono text-[13px] font-semibold">{w.name}</span>
                    <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neutral-600">{w.kind}</span>
                    <span className="ml-auto text-xs text-neutral-500">{w.status} · {w.busy}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="flex items-center gap-2 text-sm font-semibold"><Terminal className="h-4 w-4" /> Same steps from code: CLI and Python SDK</div>
            <div className="mt-3"><TypedTerminal /></div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="rounded-3xl bg-neutral-900 px-8 py-16 text-center text-white md:px-16">
            <h2 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">Have a vision problem on your own data?</h2>
            <p className="mx-auto mt-5 max-w-xl text-neutral-300">Tell us what the cameras see and what you need out of it. We will show you the path on your hardware.</p>
            <div className="mt-8 flex justify-center"><BookCall size="lg" className="!bg-white !text-neutral-900 hover:!bg-neutral-100" /></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[#E5E5E5] py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-xs text-neutral-500 md:flex-row md:items-center md:justify-between">
        <Logo />
        <p className="max-w-xl leading-relaxed">Demo values come from a demo project in the real app. Example photo from the COCO dataset (cocodataset.org); COCO annotations are CC BY 4.0 and each image keeps its Flickr licence.</p>
      </div>
    </footer>
  );
}
