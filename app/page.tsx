import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award, Bot, Eye, History, Hourglass, ListChecks, Quote, ShieldCheck, Star, UserCheck } from "lucide-react";
import { MemoryArt } from "@/components/ExhibitCard";
import { Explorer } from "@/components/Explorer";
import { Icon } from "@/components/Icon";
import { CountUp } from "@/components/motion";
import { ROOMS } from "@/lib/data";
import { allExhibits, listEvents, listRooms } from "@/lib/museum";

export default async function Home() {
  const [exhibits, rooms, events] = await Promise.all([allExhibits(), listRooms(), listEvents(150)]);
  const fading = rooms.reduce((n, r) => n + r.fading, 0);
  const pick = (id: string) => exhibits.find((e) => e.id === id)!;
  const featured = [
    { e: pick("crispr-cas9"), style: { left: "calc(50% - 330px)", top: 110, rotate: "-8deg", ["--d" as string]: ".55s" } },
    { e: pick("machine-souvenirs"), style: { left: "calc(50% - 110px)", top: 20, rotate: "2deg", zIndex: 2, ["--d" as string]: ".7s" } },
    { e: pick("jwst"), style: { left: "calc(50% + 110px)", top: 110, rotate: "8deg", ["--d" as string]: ".85s" } },
  ];

  return (
    <>
      {/* ───────── Hero */}
      <section className="wrap hero">
        <span className="sticker rise" style={{ ["--d" as string]: ".05s" }}>
          Bienvenue !
          <svg className="doodle" width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true">
            <path d="M4 22 L14 4" stroke="#fd853a" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M14 26 L30 12" stroke="#fd853a" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M20 28 L32 26" stroke="#fd853a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
        <h1 className="display rise" style={{ ["--d" as string]: ".15s" }}>
          Le musée des réussites de l&apos;Humanité, <span className="accent">2006 → 2046</span>
        </h1>

        <div className="hero-stage">
          <div className="hero-quote rise" style={{ ["--d" as string]: ".5s" }}>
            <Quote className="q" size={30} aria-hidden="true" />
            <p>
              Vingt ans de découvertes réelles, vingt ans de souvenirs rapportés du futur. Venez les voir… avant qu&apos;ils
              ne s&apos;effacent.
            </p>
          </div>
          <div className="hero-rating rise" style={{ ["--d" as string]: ".6s" }}>
            <div className="stars" aria-label="Cinq étoiles">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={20} fill="currentColor" strokeWidth={0} />)}
            </div>
            <b><CountUp value={exhibits.length} /> œuvres</b>
            <span>dans <CountUp value={rooms.length} /> salles</span>
          </div>

          <div className="hero-half" aria-hidden="true" />
          {featured.map(({ e, style }) => (
            <Link key={e.id} href={`/expo/${e.id}`} className="polaroid" style={style}>
              <MemoryArt exhibit={e} />
              <b>{e.title}</b>
              <small>{e.year} · {e.real ? "Fait réel" : "Souvenir du futur"}</small>
            </Link>
          ))}
          <span className="note rise" style={{ left: "calc(50% + 320px)", top: 330, rotate: "-6deg", ["--d" as string]: "1.1s" }}>
            ← touchez un souvenir<br />pour le raviver
          </span>
          <div className="hero-cta">
            <Link href="#frise" className="btn btn-gold">Commencer la visite <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link href="/agents" className="btn btn-ghost">Faire visiter une IA</Link>
          </div>
        </div>
      </section>

      {/* ───────── Fading memories callout */}
      <section className="wrap" style={{ paddingBottom: 40 }}>
        <div className="callout info reveal">
          <History size={22} aria-hidden="true" />
          <p style={{ margin: 0 }}>
            <b>Vos souvenirs du futur s&apos;effacent.</b>{" "}
            <span className="muted">
              Chaque œuvre se brouille quand personne ne la regarde ({fading} sont déjà menacées). Ouvrez-la — ou demandez à
              une IA de le faire — pour lui rendre ses couleurs.
            </span>
          </p>
        </div>
      </section>

      {/* ───────── Rooms */}
      <section className="dark section" id="salles">
        <div className="wrap">
          <div className="section-head reveal">
            <div>
              <div className="eyebrow">Plan du musée</div>
              <h2 className="display">Six salles, une même <span className="accent">aventure humaine</span></h2>
            </div>
            <p className="muted">Des laboratoires aux coopératives de quartier : choisissez une salle et laissez-vous guider.</p>
          </div>
          <div className="rooms">
            {rooms.map((r, i) => (
              <Link key={r.id} href={`/salles/${r.id}`} className="room reveal" style={{ ["--i" as string]: i % 3 }}>
                <span className="ico"><Icon name={r.icon} size={26} /></span>
                <h3>{r.name}</h3>
                <p>{r.tagline}</p>
                <div className="meta">
                  <span>{r.count} œuvres</span>
                  {r.fading > 0 && <span className="warn"><History size={14} aria-hidden="true" /> {r.fading} à raviver</span>}
                  <span className="go"><ArrowRight size={18} aria-hidden="true" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Collection */}
      <section className="wrap section" id="frise">
        <div className="section-head reveal">
          <div>
            <div className="eyebrow">Exposition permanente</div>
            <h2 className="display">La grande frise, <span className="accent">2006 → 2046</span></h2>
          </div>
          <p className="muted">Cherchez, filtrez par salle ou par époque. Les faits réels et les souvenirs du futur sont toujours signalés.</p>
        </div>
        <Explorer exhibits={exhibits} rooms={ROOMS} />
      </section>

      {/* ───────── AI visitors */}
      <section className="wrap section">
        <div className="section-head reveal">
          <div>
            <div className="eyebrow" style={{ color: "var(--ai)" }}>Ouvert aux IA · protocole MCP</div>
            <h2 className="display">Votre assistant IA peut visiter le musée</h2>
          </div>
          <Link href="/agents" className="btn btn-dark"><Bot size={18} aria-hidden="true" /> Brancher une IA</Link>
        </div>
        <div className="steps">
          <div className="step reveal" style={{ ["--i" as string]: 0 }}>
            <span className="n"><Eye size={22} aria-hidden="true" /></span>
            <h3>Elle visite, vous la voyez</h3>
            <p>Chaque œuvre qu&apos;elle consulte s&apos;illumine sur le site et retrouve ses couleurs, en direct.</p>
          </div>
          <div className="step reveal" style={{ ["--i" as string]: 1 }}>
            <span className="n"><UserCheck size={22} aria-hidden="true" /></span>
            <h3>Un humain décide</h3>
            <p>Elle peut proposer une œuvre ; seul un conservateur humain peut la publier, depuis son téléphone.</p>
          </div>
          <div className="step reveal" style={{ ["--i" as string]: 2 }}>
            <span className="n"><ShieldCheck size={22} aria-hidden="true" /></span>
            <h3>Elle ne peut rien casser</h3>
            <p>Clés d&apos;accès, vérification de chaque demande, bouclier anti-injection et aucune suppression possible.</p>
          </div>
        </div>
        <p className="muted reveal" style={{ marginTop: 18 }}>
          <CountUp value={events.length} /> actions d&apos;IA visiteuses enregistrées dans le journal du musée.
        </p>
      </section>

      {/* ───────── Activities */}
      <section className="wrap section" style={{ paddingTop: 10 }}>
        <div className="section-head reveal">
          <div>
            <div className="eyebrow">À faire au musée</div>
            <h2 className="display">Laissez <span className="accent">votre trace</span> dans l&apos;histoire</h2>
          </div>
        </div>
        <div className="steps">
          {[
            { href: "/capsules", icon: Hourglass, t: "Capsules temporelles", d: "Scellez un message que personne ne pourra lire avant 2046." },
            { href: "/quiz", icon: ListChecks, t: "Quiz du futur", d: "Des quiz écrits par des IA visiteuses, à partir des œuvres." },
            { href: "/passeports", icon: Award, t: "Passeports des IA", d: "Les badges gagnés par les IA qui explorent le musée." },
          ].map((a, i) => (
            <Link key={a.href} href={a.href} className="step reveal" style={{ ["--i" as string]: i, textDecoration: "none" }}>
              <span className="n"><a.icon size={22} aria-hidden="true" /></span>
              <h3>{a.t}</h3>
              <p>{a.d}</p>
              <span style={{ display: "inline-flex", gap: 6, alignItems: "center", marginTop: 14, color: "var(--gold)", fontWeight: 700 }}>
                Découvrir <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
