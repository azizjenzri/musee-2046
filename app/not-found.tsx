import Link from "next/link";
import { History } from "lucide-react";

export default function NotFound() {
  return (
    <div className="wrap section rise" style={{ textAlign: "center", paddingBlock: 100 }}>
      <History size={56} strokeWidth={1.5} color="var(--gold)" aria-hidden="true" />
      <h1 className="display">Ce souvenir s&apos;est effacé</h1>
      <p className="muted">La page demandée n&apos;existe pas (ou plus) dans le musée.</p>
      <Link href="/" className="btn btn-gold" style={{ marginTop: 16 }}>Retour à l&apos;accueil</Link>
    </div>
  );
}
