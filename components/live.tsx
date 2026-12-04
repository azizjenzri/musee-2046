"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { AgentEvent } from "@/lib/museum";

export interface LiveSnapshot {
  now: number;
  fadeMs: number;
  memory: Record<string, number>;
  events: AgentEvent[];
  pending: number;
}

const LiveCtx = createContext<LiveSnapshot | null>(null);

/** Polls the museum state every 2 s (serverless-friendly, works across Vercel instances via Redis). */
export function LiveProvider({ initial, children }: { initial: LiveSnapshot; children: React.ReactNode }) {
  const [snap, setSnap] = useState(initial);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch("/api/live", { cache: "no-store" });
        if (r.ok && alive) setSnap(await r.json());
      } catch {
        /* offline: keep last snapshot */
      }
    };
    const id = setInterval(tick, 2000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return <LiveCtx.Provider value={snap}>{children}</LiveCtx.Provider>;
}

export function useLive() {
  const v = useContext(LiveCtx);
  if (!v) throw new Error("useLive outside LiveProvider");
  return v;
}

export function levelOf(snap: LiveSnapshot, id: string) {
  const t = snap.memory[id];
  if (!t) return 0.15;
  return Math.max(0.15, 1 - (snap.now - t) / snap.fadeMs);
}

/** An AI read this exhibit in the last 8 seconds. */
export function isBeingRead(snap: LiveSnapshot, id: string) {
  return snap.events.some((e) => e.target === id && snap.now - e.ts < 8000);
}

export const memoryStyle = (level: number): React.CSSProperties => ({
  filter: `blur(${((1 - level) * 4).toFixed(1)}px) grayscale(${Math.round((1 - level) * 85)}%)`,
  opacity: 0.55 + level * 0.45,
});
