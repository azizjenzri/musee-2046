import { headers } from "next/headers";
import { listEvents, listProposals, memoryMap } from "./museum";

export async function liveSnapshot() {
  const [memory, events, proposals] = await Promise.all([memoryMap(), listEvents(20), listProposals()]);
  return {
    now: Date.now(),
    fadeMs: Number(process.env.MEMORY_FADE_MINUTES ?? 20) * 60_000,
    memory,
    events,
    pending: proposals.filter((p) => p.status === "en_attente").length,
  };
}

export async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
