import Link from "next/link";
import { notFound } from "next/navigation";
import { isCurator, LoginForm, ProposalCard } from "@/components/curation";
import { siteUrl } from "@/lib/live";
import { getProposal } from "@/lib/museum";

export default async function ProposalPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string }>;
}) {
  const [{ id }, { erreur }] = await Promise.all([params, searchParams]);
  const p = await getProposal(id);
  if (!p) notFound();
  const [curator, baseUrl] = await Promise.all([isCurator(), siteUrl()]);
  const back = `/curation/${p.id}`;

  return (
    <div className="wrap section" style={{ maxWidth: 820 }}>
      <Link href="/curation" className="muted">← Toutes les propositions</Link>
      <h1 className="display" style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", margin: "14px 0" }}>Une IA propose une œuvre</h1>
      {!curator && p.status === "en_attente" && <div style={{ marginBottom: 20 }}><LoginForm next={back} error={!!erreur} /></div>}
      <ProposalCard p={p} baseUrl={baseUrl} back={back} canDecide={curator} />
    </div>
  );
}
