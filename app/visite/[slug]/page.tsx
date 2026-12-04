import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Compass } from "lucide-react";
import { MemoryArt } from "@/components/ExhibitCard";
import { SpeakButton } from "@/components/client-bits";
import { roomById, type Exhibit } from "@/lib/data";
import { siteUrl } from "@/lib/live";
import { getExhibit, getTour } from "@/lib/museum";

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tour = await getTour(slug);
  if (!tour) notFound();
  const exhibits = (await Promise.all(tour.exhibitIds.map(getExhibit))).filter((e): e is Exhibit => !!e);
  const easy = tour.accessibility.includes("facile_a_lire");
  const audio = tour.accessibility.includes("audio");
  const large = tour.accessibility.includes("gros_caracteres");
  const url = `${await siteUrl()}/visite/${tour.slug}`;
  const qr = await QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#0b0a10", light: "#f1ece2" } });

  return (
    <div className="wrap section rise" style={{ maxWidth: 900, fontSize: large ? "1.2rem" : undefined }}>
      <div className="eyebrow">Visite guidée · créée par {tour.createdBy}</div>
      <h1 className="display" style={{ fontSize: "clamp(2rem,4vw,3rem)", margin: "6px 0 10px" }}><Compass size={40} color="var(--gold)" style={{ verticalAlign: -4, marginRight: 10 }} aria-hidden="true" />{tour.title}</h1>
      <p className="muted">
        {exhibits.length} étapes · environ {tour.durationMin} minutes · centres d&apos;intérêt : {tour.interests.join(", ")}
      </p>

      <div className="panel" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "center", margin: "20px 0 30px" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem" }}>Accessibilité de ce parcours</h2>
          {tour.notes.length ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>{tour.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Parcours standard.</p>
          )}
        </div>
        <div style={{ textAlign: "center", width: 120 }}>
          <div style={{ width: 120, borderRadius: 10, overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: qr }} />
          <small className="muted">Emporter la visite</small>
        </div>
      </div>

      <ol style={{ listStyle: "none", padding: 0, display: "grid", gap: 18 }}>
        {exhibits.map((e, i) => {
          const text = easy ? e.easyRead : e.description;
          return (
            <li key={e.id} className="panel" style={{ display: "grid", gridTemplateColumns: "minmax(0,220px) 1fr", gap: 20 }}>
              <MemoryArt exhibit={e} />
              <div>
                <div className="eyebrow">Étape {i + 1} · {e.year} · {roomById(e.room)?.name}</div>
                <h2 className="display" style={{ fontSize: "1.4rem", margin: "6px 0" }}>
                  <Link href={`/expo/${e.id}`}>{e.title}</Link>
                </h2>
                <p style={{ margin: "0 0 12px" }}>{text}</p>
                {audio && <SpeakButton text={`Étape ${i + 1}. ${e.title}. ${text}`} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
