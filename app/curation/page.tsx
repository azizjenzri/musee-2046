import { isCurator, LoginForm, LogoutButton, ProposalCard } from "@/components/curation";
import { siteUrl } from "@/lib/live";
import { listProposals } from "@/lib/museum";

export default async function CurationPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  const [curator, proposals, baseUrl] = await Promise.all([isCurator(), listProposals(), siteUrl()]);
  const pending = proposals.filter((p) => p.status === "en_attente");
  const done = proposals.filter((p) => p.status !== "en_attente").slice(0, 10);

  return (
    <div className="wrap section" style={{ maxWidth: 920 }}>
      <div className="section-head">
        <div>
          <div className="eyebrow">Humain dans la boucle</div>
          <h1 className="display" style={{ fontSize: "clamp(2rem,4vw,3rem)", margin: "6px 0 0" }}>Conservation</h1>
        </div>
        {curator && <LogoutButton />}
      </div>
      <p className="muted">
        Les IA peuvent <b>proposer</b> des œuvres via MCP, jamais les publier. Chaque proposition attend ici la décision
        d&apos;un conservateur humain (expiration après 60 minutes).
      </p>
      {!curator && <div style={{ margin: "20px 0" }}><LoginForm next="/curation" error={!!erreur} /></div>}

      <h2 className="display" style={{ marginTop: 30 }}>En attente ({pending.length})</h2>
      <div style={{ display: "grid", gap: 14 }}>
        {pending.length === 0 && <p className="muted">Aucune proposition en attente.</p>}
        {pending.map((p) => <ProposalCard key={p.id} p={p} baseUrl={baseUrl} back="/curation" canDecide={curator} />)}
      </div>

      {done.length > 0 && (
        <>
          <h2 className="display" style={{ marginTop: 36 }}>Historique</h2>
          <div style={{ display: "grid", gap: 14 }}>
            {done.map((p) => <ProposalCard key={p.id} p={p} baseUrl={baseUrl} back="/curation" canDecide={false} />)}
          </div>
        </>
      )}
    </div>
  );
}
