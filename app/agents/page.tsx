import { siteUrl } from "@/lib/live";
import { PROMPT_DOCS, RESOURCE_DOCS, TOOL_DOCS } from "@/lib/mcp";
import { DEMO_KEY } from "@/lib/security";

export default async function AgentsPage() {
  const base = await siteUrl();
  const endpoint = `${base}/mcp`;
  const demoKeyActive = !process.env.MCP_API_KEYS;

  const claudeDesktop = JSON.stringify(
    {
      mcpServers: {
        "musee-2046": {
          command: "npx",
          args: ["-y", "mcp-remote", endpoint, "--header", "Authorization:Bearer ${MUSEE_KEY}"],
          env: { MUSEE_KEY: demoKeyActive ? DEMO_KEY : "<votre-clé>" },
        },
      },
    },
    null,
    2,
  );
  const cursor = JSON.stringify(
    { mcpServers: { "musee-2046": { url: endpoint, headers: { Authorization: `Bearer ${demoKeyActive ? DEMO_KEY : "<votre-clé>"}` } } } },
    null,
    2,
  );

  return (
    <div className="wrap section rise" style={{ maxWidth: 920 }}>
      <div className="eyebrow">Interopérabilité · Model Context Protocol</div>
      <h1 className="display" style={{ fontSize: "clamp(2rem,4vw,3rem)", margin: "6px 0 10px" }}>Faites visiter le musée <span className="accent">à votre IA</span></h1>
      <p className="muted" style={{ fontSize: "1.1rem" }}>
        Le musée expose un serveur MCP : Claude, ChatGPT, Copilot, Cursor ou un modèle local peuvent chercher des œuvres,
        créer des visites guidées, signer le livre d&apos;or et proposer de nouvelles œuvres — sous le contrôle d&apos;un humain.
      </p>

      <div className="panel" style={{ margin: "24px 0" }}>
        <h2 style={{ fontSize: "1.1rem" }}>Point d&apos;accès MCP (Streamable HTTP)</h2>
        <pre className="code">{endpoint}</pre>
        <p className="muted" style={{ fontSize: ".9rem", marginBottom: 0 }}>
          Sans clé : lecture seule. Avec clé (<code className="inline">Authorization: Bearer …</code>) : actions.
          {demoKeyActive && <> Clé de test du jury : <code className="inline">{DEMO_KEY}</code></>}
        </p>
      </div>

      <h2 className="display">Les {TOOL_DOCS.length} outils</h2>
      <div style={{ display: "grid", gap: 10, margin: "14px 0 30px" }}>
        {TOOL_DOCS.map((t) => (
          <div key={t.name} className="panel" style={{ padding: "12px 16px", display: "flex", gap: 14, alignItems: "baseline", flexWrap: "wrap" }}>
            <code className="inline">{t.name}</code>
            <span className={`badge ${t.kind === "lecture" ? "" : t.kind === "action" ? "ai" : "fiction"}`}>{t.kind}</span>
            <span className="muted">{t.text}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 34 }}>
        <div className="panel">
          <h2 className="panel-title">Ressources MCP</h2>
          {RESOURCE_DOCS.map((r) => (
            <p key={r.uri} style={{ margin: "0 0 10px" }}><code className="inline">{r.uri}</code><br /><span className="muted">{r.text}</span></p>
          ))}
        </div>
        <div className="panel">
          <h2 className="panel-title">Prompts prêts à l&apos;emploi</h2>
          {PROMPT_DOCS.map((p) => (
            <p key={p.name} style={{ margin: "0 0 10px" }}><code className="inline">{p.name}</code><br /><span className="muted">{p.text}</span></p>
          ))}
        </div>
      </div>

      <h2 className="display">Se brancher</h2>
      <h3>Claude.ai (connecteur personnalisé)</h3>
      <p className="muted">Paramètres → Connecteurs → Ajouter un connecteur personnalisé, puis l&apos;URL :</p>
      <pre className="code">{`${endpoint}${demoKeyActive ? `?key=${DEMO_KEY}` : "?key=<votre-clé>"}`}</pre>
      <h3>Claude Desktop</h3>
      <p className="muted">Dans <code className="inline">claude_desktop_config.json</code> :</p>
      <pre className="code">{claudeDesktop}</pre>
      <h3>Cursor / VS Code / Windsurf</h3>
      <pre className="code">{cursor}</pre>
      <h3>MCP Inspector</h3>
      <pre className="code">npx @modelcontextprotocol/inspector</pre>
      <p className="muted">Transport « Streamable HTTP », URL ci-dessus, en-tête Authorization si besoin.</p>

      <h2 className="display" style={{ marginTop: 34 }}>Pourquoi une IA ne peut pas tout casser</h2>
      <ul className="muted" style={{ lineHeight: 1.9 }}>
        <li><b>Authentification</b> : clés API hachées (SHA-256, comparaison à temps constant) avec droits <i>read</i> / <i>write</i>.</li>
        <li><b>Validation</b> : chaque paramètre est vérifié par un schéma (types, longueurs, formats, listes fermées) ; HTML et caractères invisibles retirés.</li>
        <li><b>Humain dans la boucle</b> : une IA peut proposer une œuvre, seul un conservateur connecté peut la publier.</li>
        <li><b>Anti-injection</b> : les contenus sont renvoyés comme données « untrusted », les instructions cachées sont détectées et neutralisées (voir l&apos;œuvre « La Grande Injection de 2031 »).</li>
        <li><b>Moindre privilège</b> : aucun outil de suppression n&apos;existe. Limite de 60 requêtes/minute, 5 propositions en attente max par agent.</li>
        <li><b>Traçabilité</b> : chaque action d&apos;IA est journalisée et affichée en direct.</li>
      </ul>
    </div>
  );
}
