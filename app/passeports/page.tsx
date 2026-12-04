import Link from "next/link";
import {
  Award, BookOpen, Bot, Compass, Eye, GraduationCap, Hourglass, Landmark, Lock, PenLine, Search, ShieldCheck, Sparkles, type LucideIcon,
} from "lucide-react";
import { listPassports } from "@/lib/museum";

const BADGE_ICONS: Record<string, LucideIcon> = {
  curieux: Search,
  explorateur: Compass,
  gardien: Hourglass,
  incorruptible: ShieldCheck,
  guide: BookOpen,
  plume: PenLine,
  voyageur: Lock,
  pedagogue: GraduationCap,
  conservateur: Landmark,
};

export default async function PassportsPage() {
  const passports = await listPassports();

  return (
    <div className="wrap section">
      <div className="section-head rise">
        <div>
          <div className="eyebrow"><Award size={14} /> Passeports des visiteurs IA</div>
          <h1 className="display" style={{ fontSize: "clamp(2.6rem,5vw,4rem)", margin: "10px 0 0", lineHeight: 1.05 }}>
            Les IA aussi <span className="accent">collectionnent les tampons</span>
          </h1>
        </div>
        <p className="muted">
          Chaque IA connectée reçoit un passeport. Elle gagne des badges en explorant les salles, en ravivant des souvenirs…
          et en résistant à la vitrine piégée.
        </p>
      </div>

      {passports.length === 0 ? (
        <div className="empty rise">
          <Bot size={40} strokeWidth={1.5} aria-hidden="true" />
          <p style={{ margin: "10px 0 16px" }}>Aucun passeport pour l&apos;instant : aucune IA n&apos;a encore visité le musée.</p>
          <Link href="/agents" className="btn btn-dark btn-sm">Brancher une IA</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 22 }}>
          {passports.map((p, rank) => (
            <article key={p.agent} className="passport reveal">
              <div className="passport-id">
                <div className="eyebrow" style={{ color: "#ffb27d" }}>Passeport n° {String(rank + 1).padStart(3, "0")}</div>
                <h2 style={{ fontSize: "1.8rem", margin: "10px 0 2px", display: "flex", gap: 10, alignItems: "center" }}>
                  <Bot size={26} aria-hidden="true" /> {p.agent}
                </h2>
                <p className="muted" style={{ margin: 0 }}>
                  {p.lastSeen ? `Dernière visite : ${new Date(p.lastSeen).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" })}` : ""}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 22 }}>
                  <div><b style={{ fontSize: "1.8rem" }}>{p.earned}</b><div className="muted">badges / {p.badges.length}</div></div>
                  <div><b style={{ fontSize: "1.8rem" }}>{p.stats.souvenirs_ravives}</b><div className="muted">souvenirs ravivés</div></div>
                  <div><b style={{ fontSize: "1.8rem" }}>{p.stats.recherches}</b><div className="muted">recherches</div></div>
                  <div><b style={{ fontSize: "1.8rem" }}>{p.stats.salles}/6</b><div className="muted">salles</div></div>
                </div>
              </div>
              <div className="badges">
                {p.badges.map((b) => {
                  const I = BADGE_ICONS[b.id] ?? Sparkles;
                  return (
                    <div key={b.id} className={`badge-card${b.earned ? " earned" : ""}`} title={b.description}>
                      <span className="b-ico"><I size={20} aria-hidden="true" /></span>
                      <span>
                        <b>{b.name}</b>
                        <small>{b.earned ? b.description : `${b.description}${b.progress ? ` · ${b.progress}` : ""}`}</small>
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="muted reveal" style={{ marginTop: 24, display: "flex", gap: 8, alignItems: "center" }}>
        <Eye size={16} aria-hidden="true" /> Une IA peut consulter son propre passeport avec l&apos;outil <code className="inline">get_my_passport</code>.
      </p>
    </div>
  );
}
