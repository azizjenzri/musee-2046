"use client";

import Link from "next/link";
import { ScanEye } from "lucide-react";
import type { Exhibit } from "@/lib/data";
import { ROOMS } from "@/lib/data";
import { Icon } from "./Icon";
import { isBeingRead, levelOf, memoryStyle, useLive } from "./live";

export function ExhibitArt({ exhibit, level, big = false }: { exhibit: Exhibit; level: number; big?: boolean }) {
  const hue = ROOMS.find((r) => r.id === exhibit.room)?.hue ?? 40;
  return (
    <div className={`art${big ? " big" : ""}`} style={{ ["--h" as string]: hue, ...memoryStyle(level) }} aria-hidden="true">
      <span className="glyph"><Icon name={exhibit.icon} size={big ? 56 : 36} strokeWidth={1.5} /></span>
    </div>
  );
}

function MemoryBadge({ level }: { level: number }) {
  const pct = Math.round(level * 100);
  return (
    <span className="memory" title="Les souvenirs du futur s'effacent quand personne ne les consulte">
      <span className="bar"><i style={{ width: `${pct}%` }} /></span>
      Souvenir {pct} %
    </span>
  );
}

export function MemoryArt({ exhibit, big }: { exhibit: Exhibit; big?: boolean }) {
  const snap = useLive();
  const level = levelOf(snap, exhibit.id);
  return (
    <div style={{ position: "relative" }}>
      <ExhibitArt exhibit={exhibit} level={level} big={big} />
      <MemoryBadge level={level} />
    </div>
  );
}

export function ExhibitCard({ exhibit, index = 0 }: { exhibit: Exhibit; index?: number }) {
  const snap = useLive();
  const level = levelOf(snap, exhibit.id);
  const reading = isBeingRead(snap, exhibit.id);
  return (
    <Link href={`/expo/${exhibit.id}`} className={`card reveal${reading ? " reading" : ""}`} style={{ ["--i" as string]: index % 4 }}>
      {reading && <span className="ghost-tag"><ScanEye size={14} aria-hidden="true" /> Une IA lit cette œuvre</span>}
      <div style={{ position: "relative" }}>
        <ExhibitArt exhibit={exhibit} level={level} />
        <MemoryBadge level={level} />
      </div>
      <div className="card-body">
        <div className="year">
          <b>{exhibit.year}</b>
          <span className={`badge ${exhibit.real ? "real" : exhibit.createdBy ? "ai" : "fiction"}`}>
            {exhibit.real ? "Fait réel" : exhibit.createdBy ? "Proposé par une IA" : "Souvenir du futur"}
          </span>
        </div>
        <h3>{exhibit.title}</h3>
        <p>{exhibit.summary}</p>
      </div>
    </Link>
  );
}
