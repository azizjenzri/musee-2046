import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ExhibitCard } from "@/components/ExhibitCard";
import { Icon } from "@/components/Icon";
import { ROOMS, roomById } from "@/lib/data";
import { allExhibits } from "@/lib/museum";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = roomById(id);
  if (!room) notFound();
  const exhibits = (await allExhibits()).filter((e) => e.room === room.id);
  const i = ROOMS.findIndex((r) => r.id === room.id);
  const next = ROOMS[(i + 1) % ROOMS.length];

  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link> <ChevronRight size={14} /> <Link href="/#salles">Salles</Link> <ChevronRight size={14} />
          <span style={{ color: "var(--text)" }}>{room.name}</span>
        </nav>
      </div>
      <section className="dark section" style={{ marginTop: 20 }}>
        <div className="wrap rise">
          <span className="room" style={{ display: "inline-flex", padding: 0, background: "none", border: 0 }}>
            <span className="ico"><Icon name={room.icon} size={28} /></span>
          </span>
          <h1 className="display" style={{ fontSize: "clamp(2.6rem,5vw,4rem)", margin: "18px 0 8px", lineHeight: 1.05 }}>{room.name}</h1>
          <p className="muted" style={{ fontSize: "1.2rem", margin: 0 }}>{room.tagline}</p>
          <p className="hand" style={{ fontSize: "1.5rem", margin: "16px 0 0" }}>{exhibits.length} œuvres vous attendent</p>
        </div>
      </section>
      <div className="wrap section">
        <div className="grid">
          {exhibits.map((e, i) => <ExhibitCard key={e.id} exhibit={e} index={i} />)}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 40 }}>
          <Link href={`/salles/${next.id}`} className="btn btn-ghost">
            Salle suivante : {next.name} <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );
}
