"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import type { Exhibit, Room } from "@/lib/data";
import { ExhibitCard } from "./ExhibitCard";
import { Icon } from "./Icon";

const DECADES = [
  { label: "2006 – 2015", note: "les fondations", from: 2006, to: 2015 },
  { label: "2016 – 2025", note: "l'accélération", from: 2016, to: 2025 },
  { label: "2026 – 2035", note: "les grands virages", from: 2026, to: 2035 },
  { label: "2036 – 2046", note: "le futur aperçu", from: 2036, to: 2046 },
];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Kind = "tout" | "reel" | "futur";

export function Explorer({ exhibits, rooms }: { exhibits: Exhibit[]; rooms: Room[] }) {
  const [q, setQ] = useState("");
  const [room, setRoom] = useState<string | null>(null);
  const [kind, setKind] = useState<Kind>("tout");

  const filtered = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return exhibits.filter((e) => {
      if (room && e.room !== room) return false;
      if (kind === "reel" && !e.real) return false;
      if (kind === "futur" && e.real) return false;
      const hay = norm(`${e.title} ${e.summary} ${e.inventors} ${e.tags.join(" ")} ${e.year}`);
      return words.every((w) => hay.includes(w));
    });
  }, [exhibits, q, room, kind]);

  const filtering = q || room || kind !== "tout";
  const reset = () => {
    setQ("");
    setRoom(null);
    setKind("tout");
  };

  return (
    <div>
      <div className="explorer-bar" role="search">
        <label className="search">
          <Search size={20} aria-hidden="true" />
          <span className="sr-only" style={{ position: "absolute", left: -9999 }}>Rechercher une œuvre</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une invention, une année, un inventeur…" />
          {q && (
            <button className="chip" style={{ padding: 6 }} onClick={() => setQ("")} aria-label="Effacer la recherche"><X size={16} /></button>
          )}
        </label>
        <div className="chips" role="group" aria-label="Type d'œuvre">
          {(["tout", "reel", "futur"] as Kind[]).map((k) => (
            <button key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === "tout" ? "Tout" : k === "reel" ? "Faits réels" : "Souvenirs du futur"}
            </button>
          ))}
        </div>
      </div>
      <div className="chips" role="group" aria-label="Filtrer par salle" style={{ marginBottom: 22 }}>
        <button className="chip" aria-pressed={!room} onClick={() => setRoom(null)}>Toutes les salles</button>
        {rooms.map((r) => (
          <button key={r.id} className="chip" aria-pressed={room === r.id} onClick={() => setRoom(room === r.id ? null : r.id)}>
            <Icon name={r.icon} size={16} /> {r.name}
          </button>
        ))}
      </div>

      {filtering && (
        <p className="result-count" aria-live="polite">
          {filtered.length} œuvre{filtered.length > 1 ? "s" : ""} trouvée{filtered.length > 1 ? "s" : ""}
          {" · "}<button onClick={reset} style={{ border: 0, background: "none", color: "var(--gold)", fontWeight: 600, cursor: "pointer", font: "inherit" }}>Tout réinitialiser</button>
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="empty">
          <SearchX size={40} strokeWidth={1.5} aria-hidden="true" />
          <p style={{ margin: "10px 0 16px" }}>Aucun souvenir ne correspond… peut-être s&apos;est-il effacé ?</p>
          <button className="btn btn-ghost btn-sm" onClick={reset}>Voir toutes les œuvres</button>
        </div>
      ) : filtering ? (
        <div className="grid">{filtered.map((e, i) => <ExhibitCard key={e.id} exhibit={e} index={i} />)}</div>
      ) : (
        DECADES.map((d) => {
          const items = filtered.filter((e) => e.year >= d.from && e.year <= d.to);
          if (!items.length) return null;
          return (
            <div key={d.label} className="decade">
              <div className="decade-h reveal">
                <h3>{d.label}</h3>
                <span className="hand">{d.note}</span>
              </div>
              <div className="grid">{items.map((e, i) => <ExhibitCard key={e.id} exhibit={e} index={i} />)}</div>
            </div>
          );
        })
      )}
    </div>
  );
}
