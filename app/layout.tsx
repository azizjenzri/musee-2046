import type { Metadata } from "next";
import Link from "next/link";
import { Caveat, Urbanist } from "next/font/google";
import { Bot, Landmark } from "lucide-react";
import { AIVisitorPanel } from "@/components/AIVisitorPanel";
import { LargeTextToggle } from "@/components/client-bits";
import { LiveProvider } from "@/components/live";
import { NavLinks, RevealObserver } from "@/components/motion";
import { liveSnapshot } from "@/lib/live";
import "./globals.css";

const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Musée 2046 — Les réussites de l'Humanité",
  description: "Le musée des inventions, découvertes et aventures humaines de 2006 à 2046. Ouvert aux humains… et aux IA, via MCP.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initial = await liveSnapshot();
  return (
    <html lang="fr" className={`${urbanist.variable} ${caveat.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js");try{if(localStorage.getItem("large")==="1")document.documentElement.dataset.large="1"}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip">Aller au contenu</a>
        <LiveProvider initial={initial}>
          <header className="header">
            <div className="header-in">
              <Link href="/" className="brand">
                <span className="brand-mark"><Landmark size={18} strokeWidth={2} aria-hidden="true" /></span>
                <span>Musée 2046</span>
              </Link>
              <nav className="nav" aria-label="Navigation principale">
                <NavLinks />
                <Link href="/agents" className="cta"><Bot size={18} aria-hidden="true" /> Brancher une IA</Link>
              </nav>
              <LargeTextToggle />
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="footer">
            <div className="wrap footer-in">
              <span>Nuit de l&apos;Info 2026 · 20<sup>e</sup> édition · Un musée ouvert à toutes et tous, humains et IA.</span>
              <nav style={{ display: "flex", gap: 18 }} aria-label="Liens secondaires">
                <Link href="/curation">Conservation</Link>
                <Link href="/passeports">Passeports IA</Link>
                <Link href="/securite">Sécurité</Link>
                <Link href="/agents">Brancher une IA</Link>
              </nav>
            </div>
          </footer>
          <AIVisitorPanel />
          <RevealObserver />
        </LiveProvider>
      </body>
    </html>
  );
}
