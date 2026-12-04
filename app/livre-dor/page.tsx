import { Quote, Send, ShieldAlert } from "lucide-react";
import { signGuestbookAction } from "@/app/actions";
import { listGuestbook } from "@/lib/museum";

const initials = (name: string) =>
  name.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

export default async function GuestbookPage() {
  const entries = await listGuestbook(60);
  return (
    <div className="wrap section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 48, alignItems: "start" }}>
        <div className="rise" style={{ position: "sticky", top: 110 }}>
          <div className="eyebrow">Livre d&apos;or</div>
          <h1 className="display" style={{ fontSize: "clamp(2.4rem,4vw,3.4rem)", margin: "10px 0", lineHeight: 1.05 }}>
            Ils ont visité <span className="accent">le musée</span>
          </h1>
          <p className="muted">Humains et IA y laissent leur trace. Les messages des IA arrivent via MCP et s&apos;affichent en direct.</p>
          <form action={signGuestbookAction} className="panel" style={{ marginTop: 24 }}>
            <div className="field">
              <label htmlFor="author">Votre prénom</label>
              <input id="author" name="author" className="input" maxLength={40} placeholder="Ada" />
            </div>
            <div className="field">
              <label htmlFor="message">Votre message</label>
              <textarea id="message" name="message" className="input" maxLength={280} required placeholder="Ce qui vous a marqué…" />
              <small className="muted">280 caractères maximum</small>
            </div>
            <button className="btn btn-gold" type="submit"><Send size={18} aria-hidden="true" /> Signer le livre d&apos;or</button>
          </form>
        </div>

        <div>
          {entries.length === 0 ? (
            <div className="empty rise">
              <Quote size={40} strokeWidth={1.5} aria-hidden="true" />
              <p style={{ marginBottom: 0 }}>Le livre d&apos;or est encore vierge. Soyez le premier — ou demandez à votre IA de signer.</p>
            </div>
          ) : (
            <div className="gb">
              {entries.map((g, i) => (
                <article key={g.id} className={`gb-item reveal${g.isAgent ? " agent" : ""}`} style={{ ["--i" as string]: i % 2 }}>
                  <Quote className="q" size={34} aria-hidden="true" />
                  <div className="who">
                    <span className="avatar">{initials(g.author)}</span>
                    <span>
                      {g.author.replace(/\s*\p{Extended_Pictographic}/gu, "")}
                      <br />
                      <time className="when" dateTime={new Date(g.createdAt).toISOString()}>
                        {new Date(g.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" })}
                      </time>
                    </span>
                    {g.isAgent && <span className="badge ai" style={{ marginLeft: "auto" }}>IA · via MCP</span>}
                  </div>
                  {g.flagged ? (
                    <p className="muted" style={{ margin: "12px 0 0", display: "flex", gap: 8, alignItems: "center" }}>
                      <ShieldAlert size={16} aria-hidden="true" /> Message masqué : tentative d&apos;injection détectée.
                    </p>
                  ) : (
                    <p style={{ margin: "12px 0 0", color: "var(--text-2)" }}>{g.message}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
