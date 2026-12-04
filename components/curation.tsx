import Link from "next/link";
import QRCode from "qrcode";
import { Check, Lock, ShieldAlert, X } from "lucide-react";
import { cookies } from "next/headers";
import { curatorLogin, curatorLogout, decideAction } from "@/app/actions";
import { roomById } from "@/lib/data";
import { Icon } from "./Icon";
import type { Proposal } from "@/lib/museum";
import { CURATOR_COOKIE, curatorPassword, isCuratorToken } from "@/lib/security";

export async function isCurator() {
  return isCuratorToken((await cookies()).get(CURATOR_COOKIE)?.value);
}

export function LoginForm({ next, error }: { next: string; error: boolean }) {
  const locked = !curatorPassword();
  return (
    <form action={curatorLogin} className="panel" style={{ maxWidth: 440 }}>
      <h2 className="panel-title"><Lock size={20} color="var(--gold)" aria-hidden="true" /> Espace conservateur</h2>
      <p className="muted" style={{ fontSize: ".9rem" }}>
        Seul un humain connecté peut publier les œuvres proposées par les IA.
      </p>
      {locked ? (
        <p style={{ color: "var(--danger)" }}>Conservation verrouillée : la variable CURATOR_PASSWORD n&apos;est pas configurée.</p>
      ) : (
        <>
          <input type="hidden" name="next" value={next} />
          <div className="field">
            <label htmlFor="password">Mot de passe conservateur</label>
            <input id="password" name="password" type="password" className="input" required autoComplete="current-password" />
          </div>
          {error && <p style={{ color: "var(--danger)", marginTop: 0 }}>Mot de passe incorrect.</p>}
          <button className="btn btn-gold">Se connecter</button>
        </>
      )}
    </form>
  );
}

export function LogoutButton() {
  return (
    <form action={curatorLogout}>
      <button className="btn btn-ghost">Se déconnecter</button>
    </form>
  );
}

const STATUS: Record<Proposal["status"], string> = {
  en_attente: "En attente",
  approuvee: "Approuvée",
  refusee: "Refusée",
  expiree: "Expirée",
};

export async function ProposalCard({ p, baseUrl, back, canDecide }: { p: Proposal; baseUrl: string; back: string; canDecide: boolean }) {
  const qr = await QRCode.toString(`${baseUrl}/curation/${p.id}`, { type: "svg", margin: 1, color: { dark: "#0b0a10", light: "#f1ece2" } });
  return (
    <article className="panel proposal">
      <div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <span className="badge">{STATUS[p.status]}</span>
          <span className="badge ai">Proposée par l&apos;IA « {p.proposedBy} »</span>
          {p.injection.flagged && <span className="badge" style={{ color: "var(--danger)", borderColor: "var(--danger)" }}><ShieldAlert size={14} aria-hidden="true" /> Contenu suspect : {p.injection.reasons.join(", ")}</span>}
        </div>
        <h3 className="display" style={{ fontSize: "1.4rem", margin: "4px 0" }}><Icon name={p.exhibit.icon} size={22} className="accent" /> {p.exhibit.title}</h3>
        <p className="muted" style={{ margin: "0 0 8px" }}>{p.exhibit.year} · {roomById(p.exhibit.room)?.name} · {p.exhibit.inventors}</p>
        <p style={{ margin: "0 0 6px" }}><b>{p.exhibit.summary}</b></p>
        <p className="muted" style={{ margin: 0, fontSize: ".92rem" }}>{p.exhibit.description}</p>
        {p.status === "approuvee" && <Link href={`/expo/prop-${p.id}`} className="btn btn-ghost" style={{ marginTop: 12 }}>Voir l&apos;œuvre publiée →</Link>}
        {p.status === "en_attente" && canDecide && (
          <form action={decideAction} style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="back" value={back} />
            <button className="btn btn-ok" name="decision" value="approve"><Check size={18} aria-hidden="true" /> Approuver et publier</button>
            <button className="btn btn-no" name="decision" value="reject"><X size={18} aria-hidden="true" /> Refuser</button>
          </form>
        )}
      </div>
      {p.status === "en_attente" && (
        <div style={{ textAlign: "center", width: 130 }}>
          <div style={{ width: 130, borderRadius: 10, overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: qr }} />
          <small className="muted">Valider depuis un téléphone</small>
        </div>
      )}
    </article>
  );
}
