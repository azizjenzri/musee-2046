"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Award, Ban, BookOpen, Bot, ChevronDown, Compass, Eye, FileText, History, ListChecks, Lock, Map, Navigation, PenLine,
  Search, ShieldAlert, ShieldCheck, type LucideIcon,
} from "lucide-react";
import type { AgentEvent } from "@/lib/museum";
import { useLive } from "./live";

const ICONS: Record<string, LucideIcon> = {
  search_exhibits: Search,
  get_exhibit: Eye,
  list_rooms: Map,
  list_fading_memories: History,
  get_my_passport: Award,
  plan_guided_tour: Compass,
  sign_guestbook: PenLine,
  seal_time_capsule: Lock,
  create_quiz: ListChecks,
  propose_exhibit: FileText,
  check_proposal_status: BookOpen,
};

/** Where the site goes when following the AI. */
function destination(e: AgentEvent): string | null {
  if (e.denied) return null;
  switch (e.tool) {
    case "get_exhibit": return e.target ? `/expo/${e.target}` : null;
    case "plan_guided_tour": return e.target ? `/visite/${e.target}` : null;
    case "propose_exhibit": return e.target ? `/curation/${e.target}` : null;
    case "create_quiz": return e.target ? `/quiz/${e.target}` : null;
    case "sign_guestbook": return "/livre-dor";
    case "seal_time_capsule": return "/capsules";
    case "get_my_passport": return "/passeports";
    default: return null;
  }
}

const FOLLOW_KEY = "follow-ai";
const subscribeFollow = (cb: () => void) => {
  window.addEventListener("followchange", cb);
  return () => window.removeEventListener("followchange", cb);
};
const readFollow = () => {
  try {
    return localStorage.getItem(FOLLOW_KEY) === "1";
  } catch {
    return false;
  }
};

function ago(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `il y a ${s} s`;
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  return `il y a ${Math.round(s / 3600)} h`;
}

export function AIVisitorPanel() {
  const snap = useLive();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const follow = useSyncExternalStore(subscribeFollow, readFollow, () => false);
  const lastSeen = useRef<string | undefined>(snap.events[0]?.id);
  const liveNow = snap.events.some((e) => snap.now - e.ts < 30_000);

  const setFollow = (on: boolean) => {
    try {
      localStorage.setItem(FOLLOW_KEY, on ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event("followchange"));
  };

  // New AI action: pop the panel open and, in follow mode, walk with the AI.
  useEffect(() => {
    const newest = snap.events[0];
    if (!newest || newest.id === lastSeen.current) return;
    const seen = lastSeen.current;
    lastSeen.current = newest.id;
    setOpen(true);
    if (!follow) return;
    const fresh = [];
    for (const e of snap.events) {
      if (e.id === seen) break;
      fresh.push(e);
    }
    const target = fresh.map(destination).find(Boolean);
    if (target && target !== window.location.pathname) router.push(target);
  }, [snap.events, follow, router]);

  return (
    <aside className="aip" aria-label="Visiteurs IA en direct">
      {open && (
        <div className="aip-box" id="aip-box">
          <div className="aip-head">
            <span className="ai-ico"><Bot size={22} aria-hidden="true" /></span>
            <div style={{ flex: 1 }}>
              <div className="eyebrow" style={{ color: "var(--ai)" }}>En direct · via MCP</div>
              <strong>Les IA qui visitent le musée</strong>
            </div>
            <button className="icon-btn" style={{ color: "var(--muted)", borderColor: "var(--line)", height: 36 }} onClick={() => setOpen(false)} aria-label="Réduire le panneau">
              <ChevronDown size={18} />
            </button>
          </div>
          <label className={`follow${follow ? " on" : ""}`}>
            <Navigation size={18} aria-hidden="true" />
            <span style={{ flex: 1 }}>
              <b>Suivre l&apos;IA</b>
              <small>Le site vous emmène là où l&apos;IA regarde</small>
            </span>
            <input type="checkbox" role="switch" aria-label="Suivre l'IA" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
          </label>
          {snap.pending > 0 && (
            <Link href="/curation" className="aip-pending">
              <FileText size={18} aria-hidden="true" />
              {snap.pending} proposition(s) d&apos;IA attendent un conservateur humain
            </Link>
          )}
          <ul className="aip-list" aria-live="polite">
            {snap.events.length === 0 && (
              <li className="aip-ev">
                <span className="ev-ico"><Bot size={16} aria-hidden="true" /></span>
                <span>Aucune IA pour l&apos;instant. <Link href="/agents" style={{ color: "var(--ai)", fontWeight: 600 }}>Branchez la vôtre</Link> et regardez-la visiter.</span>
              </li>
            )}
            {snap.events.slice(0, 15).map((e) => {
              const I = e.denied ? Ban : e.flagged ? ShieldAlert : (ICONS[e.tool] ?? Bot);
              const href = destination(e);
              return (
                <li key={e.id} className={`aip-ev${snap.now - e.ts < 10_000 ? " fresh" : ""}${e.flagged ? " flag" : ""}${e.denied ? " deny" : ""}`}>
                  <span className="ev-ico"><I size={16} aria-hidden="true" /></span>
                  <span>
                    <b>{e.agent}</b> {href ? <Link href={href} style={{ textDecoration: "none" }}>{e.summary}</Link> : e.summary}
                    <small>{e.tool} · {ago(snap.now - e.ts)}</small>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="aip-foot">
            <Link href="/passeports"><Award size={15} aria-hidden="true" /> Passeports IA</Link>
            <Link href="/securite"><ShieldCheck size={15} aria-hidden="true" /> Sécurité en direct</Link>
          </div>
        </div>
      )}
      <button className="aip-pill" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="aip-box">
        <span className={`dot${liveNow ? " live" : ""}`} aria-hidden="true" />
        {liveNow ? "Une IA visite le musée" : "Visiteurs IA"}
        {follow && <span className="badge ai">Suivi actif</span>}
        {snap.pending > 0 && <span className="badge fiction">{snap.pending}</span>}
      </button>
    </aside>
  );
}
