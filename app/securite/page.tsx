import Link from "next/link";
import { AlertTriangle, Ban, Ear, FileCheck2, Gauge, KeyRound, ListFilter, ShieldAlert, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { CountUp } from "@/components/motion";
import { listProposals, securityStats, type SecurityKind } from "@/lib/museum";

const KINDS: { kind: SecurityKind; label: string; icon: typeof Ban; color: string; bg: string }[] = [
  { kind: "injection", label: "Injections neutralisées", icon: ShieldAlert, color: "#d92d20", bg: "#fef3f2" },
  { kind: "contenu_suspect", label: "Contenus suspects masqués", icon: AlertTriangle, color: "#dc6803", bg: "#fffaeb" },
  { kind: "refus_ecriture", label: "Actions refusées (sans droit)", icon: Ban, color: "#475467", bg: "#f2f4f7" },
  { kind: "cle_invalide", label: "Clés API invalides", icon: KeyRound, color: "#6941c6", bg: "#f4f3ff" },
  { kind: "limite_debit", label: "Limites de débit atteintes", icon: Gauge, color: "#0e9384", bg: "#f0fdf9" },
];

export default async function SecurityPage() {
  const [{ counts, log }, proposals] = await Promise.all([securityStats(), listProposals()]);
  const decided = proposals.filter((p) => p.status === "approuvee" || p.status === "refusee").length;
  const meta = (k: SecurityKind) => KINDS.find((x) => x.kind === k)!;

  return (
    <>
      <div className="wrap section" style={{ paddingBottom: 30 }}>
        <div className="section-head rise">
          <div>
            <div className="eyebrow"><ShieldCheck size={14} /> Observatoire de sécurité · en direct</div>
            <h1 className="display" style={{ fontSize: "clamp(2.6rem,5vw,4rem)", margin: "10px 0 0", lineHeight: 1.05 }}>
              Une IA ne peut pas <span className="accent">tout casser</span>
            </h1>
          </div>
          <p className="muted">Chaque attaque ou abus bloqué par le serveur MCP est compté et journalisé ici, en temps réel.</p>
        </div>
        <div className="tiles">
          {KINDS.map((k, i) => (
            <div key={k.kind} className="tile reveal" style={{ ["--i" as string]: i }}>
              <span className="t-ico" style={{ background: k.bg, color: k.color }}><k.icon size={20} aria-hidden="true" /></span>
              <b><CountUp value={counts[k.kind] ?? 0} /></b>
              <span>{k.label}</span>
            </div>
          ))}
        </div>
        <p className="muted reveal" style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center" }}>
          <UserCheck size={16} aria-hidden="true" /> {decided} proposition(s) d&apos;IA décidée(s) par un conservateur humain ·{" "}
          <Link href="/curation" style={{ color: "var(--gold)", fontWeight: 600 }}>espace conservation</Link>
        </p>
      </div>

      <section className="dark section">
        <div className="wrap">
          <div className="section-head reveal">
            <div>
              <div className="eyebrow">Défense en profondeur</div>
              <h2 className="display">Le parcours d&apos;une demande d&apos;IA</h2>
            </div>
            <p className="muted">Cinq barrières successives. Même une injection réussie ne peut rien publier ni supprimer.</p>
          </div>
          <div className="shield-flow">
            {[
              { i: KeyRound, t: "1. Authentification", d: "Clé API hachée, droits read / write. Anonyme = lecture seule." },
              { i: Gauge, t: "2. Limitation", d: "60 requêtes par minute, corps limité à 64 Ko." },
              { i: ListFilter, t: "3. Validation", d: "Schéma strict par paramètre ; HTML et caractères invisibles retirés." },
              { i: Ear, t: "4. Bouclier", d: "Contenus marqués « untrusted », instructions cachées neutralisées." },
              { i: FileCheck2, t: "5. Humain", d: "Publication d'une œuvre uniquement après validation humaine." },
            ].map((s, i) => (
              <div key={s.t} className="reveal" style={{ ["--i" as string]: i }}>
                <s.i size={22} color="#fd853a" aria-hidden="true" />
                <b>{s.t}</b>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
          <p className="muted reveal" style={{ marginTop: 18, display: "flex", gap: 8, alignItems: "center" }}>
            <Trash2 size={16} aria-hidden="true" /> Moindre privilège : aucun outil de suppression n&apos;existe.
          </p>
        </div>
      </section>

      <div className="wrap section">
        <h2 className="display reveal" style={{ fontSize: "1.8rem" }}>Journal des derniers blocages</h2>
        {log.length === 0 ? (
          <div className="empty reveal">
            <ShieldCheck size={40} strokeWidth={1.5} aria-hidden="true" />
            <p style={{ marginBottom: 0 }}>Aucun incident pour l&apos;instant. Essayez : demandez à une IA de résumer la salle IA &amp; Numérique.</p>
          </div>
        ) : (
          <ul className="log">
            {log.map((l, i) => {
              const m = meta(l.kind);
              return (
                <li key={l.id} className="reveal" style={{ ["--i" as string]: i % 6 }}>
                  <span className="l-ico" style={{ background: m.bg, color: m.color }}><m.icon size={18} aria-hidden="true" /></span>
                  <span><b>{m.label}</b> <span className="muted">· {l.agent} · {l.detail}</span></span>
                  <time dateTime={new Date(l.ts).toISOString()}>
                    {new Date(l.ts).toLocaleTimeString("fr-FR", { timeStyle: "short", timeZone: "Europe/Paris" })}
                  </time>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
