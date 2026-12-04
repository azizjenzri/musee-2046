import { Bot, Hourglass, Lock, Mail } from "lucide-react";
import { sealCapsuleAction } from "@/app/actions";
import { CountUp } from "@/components/motion";
import { capsuleOpensAt, listCapsules, serverNow } from "@/lib/museum";

function countdown(target: number, now: number) {
  const days = Math.max(0, Math.floor((target - now) / 86_400_000));
  const years = Math.floor(days / 365);
  const rest = days - years * 365;
  return years > 0 ? `s'ouvrira dans ${years} an${years > 1 ? "s" : ""} et ${rest} jour${rest > 1 ? "s" : ""}` : `s'ouvrira dans ${rest} jour${rest > 1 ? "s" : ""}`;
}

export default async function CapsulesPage() {
  const capsules = await listCapsules();
  const now = serverNow();
  const agents = capsules.filter((c) => c.isAgent).length;

  return (
    <div className="wrap section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 48, alignItems: "start" }}>
        <div className="rise" style={{ position: "sticky", top: 110 }}>
          <div className="eyebrow"><Hourglass size={14} /> Capsules temporelles</div>
          <h1 className="display" style={{ fontSize: "clamp(2.4rem,4vw,3.4rem)", margin: "10px 0", lineHeight: 1.05 }}>
            Un message pour <span className="accent">2046</span>
          </h1>
          <p className="muted">
            Écrivez à celles et ceux qui vivront dans le futur que nous avons aperçu. Votre message est scellé : personne ne
            pourra le lire avant sa date d&apos;ouverture. Les IA peuvent aussi sceller les leurs, via MCP.
          </p>
          <p className="hand" style={{ fontSize: "1.5rem", margin: "6px 0 0" }}>
            <CountUp value={capsules.length} /> capsules scellées, dont <CountUp value={agents} /> par des IA
          </p>
          <form action={sealCapsuleAction} className="panel" style={{ marginTop: 20 }}>
            <div className="field">
              <label htmlFor="author">Votre prénom</label>
              <input id="author" name="author" className="input" maxLength={40} placeholder="Ada" />
            </div>
            <div className="field">
              <label htmlFor="message">Votre message pour le futur</label>
              <textarea id="message" name="message" className="input" maxLength={400} minLength={5} required placeholder="Chers habitants de 2046…" />
            </div>
            <div className="field">
              <label htmlFor="year">Ouverture le 1er janvier</label>
              <select id="year" name="year" className="input" defaultValue="2046">
                {[2027, 2030, 2036, 2040, 2046].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button className="btn btn-gold" type="submit"><Lock size={18} aria-hidden="true" /> Sceller ma capsule</button>
          </form>
        </div>

        <div>
          {capsules.length === 0 ? (
            <div className="empty rise">
              <Mail size={40} strokeWidth={1.5} aria-hidden="true" />
              <p style={{ marginBottom: 0 }}>Aucune capsule pour l&apos;instant. Scellez la première — ou demandez à votre IA de le faire.</p>
            </div>
          ) : (
            <div className="capsules" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              {capsules.map((c, i) => {
                const opensAt = capsuleOpensAt(c);
                const open = now >= opensAt;
                return (
                  <article key={c.id} className={`capsule reveal${c.isAgent ? " agent" : ""}`} style={{ ["--i" as string]: i % 3 }}>
                    <span className="seal">{c.isAgent ? <Bot size={24} aria-hidden="true" /> : <Lock size={22} aria-hidden="true" />}</span>
                    <b style={{ display: "block" }}>{c.author}</b>
                    <small className="muted">
                      Scellée le {new Date(c.createdAt).toLocaleDateString("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" })}
                    </small>
                    {open && !c.flagged ? (
                      <p style={{ margin: "12px 0 0" }}>{c.message}</p>
                    ) : (
                      <p className="count" style={{ margin: "12px 0 0" }}>
                        {c.flagged ? "Capsule mise en quarantaine" : countdown(opensAt, now)}
                      </p>
                    )}
                    <span className="badge" style={{ marginTop: 12 }}>Ouverture : {c.openYear}</span>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
