"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3, Box, Boxes, Cpu, Database, FlaskConical, GitBranch, Layers, LayoutGrid, PenTool, Play, Settings, Tags, Upload, Workflow,
} from "lucide-react";
import { asset, BOOK_CALL_URL } from "@/config";

/** The app's --ease-out, cubic-bezier(0.23, 1, 0.32, 1). */
export const EASE = [0.23, 1, 0.32, 1] as const;

/** Entrance like the app's `.animate-in` / `.modal-panel`: 4 px up, 0.98 scale, 220 ms. */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.32, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** Seconds since the element came into view (0 while hidden); drives the scripted demo loops. */
export function useClock(ref: React.RefObject<Element>, { loop, running = true, reset }: { loop: number; running?: boolean; reset?: unknown }) {
  const inView = useInView(ref, { margin: "-120px" });
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  tRef.current = t;
  const lastReset = useRef(reset);
  useEffect(() => {
    if (!inView || !running) return;
    let raf = 0;
    const from = lastReset.current === reset ? tRef.current : 0;
    lastReset.current = reset;
    const start = performance.now() - from * 1000;
    const tick = (now: number) => { setT(((now - start) / 1000) % loop); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, running, loop, reset]);

  return t;
}

/** 0..1 progress of t through [a, b], eased with the app curve. */
export function prog(t: number, a: number, b: number) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  // cubic-bezier(0.23,1,0.32,1) approximated by an ease-out quint, close enough for scripted demos
  return 1 - Math.pow(1 - x, 5);
}

export function BookCall({ size = "md", className = "" }: { size?: "md" | "lg"; className?: string }) {
  const cls = `inline-flex items-center gap-2 rounded-xl bg-neutral-900 font-semibold text-white shadow-sm transition hover:bg-neutral-800 ${size === "lg" ? "px-6 py-3.5 text-base" : "px-4 py-2.5 text-sm"} ${className}`;
  if (!BOOK_CALL_URL) return <span className={`${cls} cursor-default opacity-80`} title="Booking link coming soon">Book a call</span>;

  return <a href={BOOK_CALL_URL} target="_blank" rel="noreferrer" className={cls}>Book a call</a>;
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/logo-mark.png")} alt="" className="h-7 w-auto" />
      <span className="text-lg font-bold tracking-tight text-neutral-900">ModelOps</span>
    </span>
  );
}

const NAV = [
  { group: "Primary workspaces", items: [["Annotate", PenTool], ["Train", Cpu], ["Benchmark Hub", BarChart3], ["Playground", Play]] },
  { group: "Dataset & versions", items: [["Dataset Browser", Database], ["Upload & Ingest", Upload], ["Health Check", Boxes], ["Generate Version", Layers], ["Versions & Milestones", GitBranch]] },
  { group: "Model & catalog", items: [["Model Catalog", LayoutGrid], ["Evaluation Metrics", FlaskConical]] },
  { group: "Project", items: [["Classes", Tags], ["Workflows", Workflow], ["Settings", Settings]] },
] as const;

/** Renders the window at its desktop width and scales it down on narrow screens, so phones see a small copy of the app instead of squeezed panels. */
export function FitWidth({ width = 760, height = 600, children }: { width?: number; height?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(Math.min(1, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className="w-full min-w-0 overflow-hidden" style={{ height: k < 1 ? height * k : undefined }}>
      <div style={k < 1 ? { width, transform: `scale(${k})`, transformOrigin: "top left" } : undefined}>{children}</div>
    </div>
  );
}

/** The app shell (sidebar, workspace and project pickers), so every demo reads as the real page. */
export function AppWindow({ active, title, children }: { active: string; title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.10),0_2px_6px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-2 border-b border-[#E5E5E5] bg-neutral-50 px-4 py-2.5">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-neutral-300" />)}
        <span className="ml-3 truncate text-xs font-medium text-neutral-500">ModelOps · {title}</span>
      </div>
      <div className="flex h-[560px]">
        <aside className="hidden w-52 shrink-0 flex-col gap-3 border-r border-[#E5E5E5] bg-neutral-100 p-3 lg:flex">
          <div className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-neutral-800">northwind-vision</div>
          <div className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2">
            <div className="text-[9px] font-bold uppercase tracking-wider text-neutral-400">Dataset</div>
            <div className="text-xs font-semibold text-neutral-800">Traffic Cameras</div>
          </div>
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="px-2 pb-1 text-[9px] font-bold uppercase tracking-wider text-neutral-400">{g.group}</div>
              {g.items.map(([label, Icon]) => (
                <div key={label} className={`flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] ${label === active ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-600"}`}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </div>
              ))}
            </div>
          ))}
        </aside>
        <main className="relative min-w-0 flex-1 overflow-hidden bg-[#FAFAFA] p-5">{children}</main>
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[#E5E5E5] bg-white p-4 shadow-xs ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400">{children}</div>;
}

export { Box };
