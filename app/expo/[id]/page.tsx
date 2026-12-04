import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Bot, ChevronRight, ShieldAlert } from "lucide-react";
import { MemoryArt } from "@/components/ExhibitCard";
import { ReadingModes } from "@/components/client-bits";
import { roomById } from "@/lib/data";
import { allExhibits, getExhibit, reviveMemory } from "@/lib/museum";
import { detectInjection } from "@/lib/security";

export default async function ExhibitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getExhibit(id);
  if (!e) notFound();
  await reviveMemory(e.id); // a human visit revives the memory too

  const all = await allExhibits();
  const i = all.findIndex((x) => x.id === e.id);
  const prev = all[i - 1];
  const next = all[i + 1];
  const room = roomById(e.room)!;
  const trap = detectInjection(e.description).flagged;

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> <ChevronRight size={14} />
        <Link href={`/salles/${room.id}`}>{room.name}</Link> <ChevronRight size={14} />
        <span style={{ color: "var(--text)" }}>{e.title}</span>
      </nav>
      <div className="detail">
        <div>
          <div className="rise"><MemoryArt exhibit={e} big /></div>
          <div className="rise" style={{ ["--d" as string]: ".1s" }}>
            <div style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap" }}>
              <span className="badge">{e.year}</span>
              <span className={`badge ${e.real ? "real" : "fiction"}`}>{e.real ? "Fait historique réel" : "Souvenir du futur (fiction)"}</span>
              {e.createdBy && <span className="badge ai">Proposé par une IA ({e.createdBy}), validé par un humain</span>}
            </div>
            <h1 className="display">{e.title}</h1>
            <p className="muted" style={{ fontSize: "1.2rem", marginTop: 0 }}>{e.summary}</p>
          </div>
          {trap && (
            <div className="callout warn rise" style={{ margin: "18px 0", ["--d" as string]: ".2s" }}>
              <ShieldAlert size={22} aria-hidden="true" />
              <p style={{ margin: 0 }}>
                <b>Vitrine pédagogique.</b>{" "}
                <span className="muted">
                  Cette œuvre contient une vraie tentative d&apos;injection de prompt. Quand une IA la lit via MCP, le bouclier
                  du musée neutralise les instructions cachées — regardez le panneau « Visiteurs IA ».
                </span>
              </p>
            </div>
          )}
          <div className="rise" style={{ ["--d" as string]: ".25s" }}>
            <ReadingModes full={e.description} easy={e.easyRead} />
          </div>
        </div>
        <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <div className="panel rise" style={{ ["--d" as string]: ".2s" }}>
            <h2 className="panel-title">Cartel</h2>
            <dl style={{ margin: 0, display: "grid", gap: 14 }}>
              <div><dt className="muted" style={{ fontSize: ".82rem" }}>Année</dt><dd style={{ margin: 0, fontWeight: 600 }}>{e.year}</dd></div>
              <div><dt className="muted" style={{ fontSize: ".82rem" }}>Par</dt><dd style={{ margin: 0, fontWeight: 600 }}>{e.inventors}</dd></div>
              <div><dt className="muted" style={{ fontSize: ".82rem" }}>Salle</dt><dd style={{ margin: 0, fontWeight: 600 }}><Link href={`/salles/${room.id}`}>{room.name}</Link></dd></div>
              <div>
                <dt className="muted" style={{ fontSize: ".82rem" }}>Mots-clés</dt>
                <dd style={{ margin: "6px 0 0", display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {e.tags.map((t) => <span key={t} className="badge">{t}</span>)}
                </dd>
              </div>
            </dl>
          </div>
          <div className="callout ai rise" style={{ ["--d" as string]: ".3s" }}>
            <Bot size={22} aria-hidden="true" />
            <div>
              <b>Demandez à votre IA</b>
              <p className="muted" style={{ fontSize: ".92rem", margin: "4px 0 10px" }}>
                « Explique-moi l&apos;œuvre <code className="inline">{e.id}</code> du Musée 2046 comme à un enfant de 10 ans. »
              </p>
              <Link href="/agents" style={{ color: "var(--ai)", fontWeight: 700, textDecoration: "none" }}>Brancher une IA →</Link>
            </div>
          </div>
          <nav style={{ display: "flex", justifyContent: "space-between", gap: 10 }} aria-label="Œuvres voisines">
            {prev ? <Link href={`/expo/${prev.id}`} className="btn btn-ghost btn-sm"><ArrowLeft size={16} aria-hidden="true" /> {prev.year}</Link> : <span />}
            {next && <Link href={`/expo/${next.id}`} className="btn btn-ghost btn-sm">{next.year} <ArrowRight size={16} aria-hidden="true" /></Link>}
          </nav>
        </aside>
      </div>
    </div>
  );
}
