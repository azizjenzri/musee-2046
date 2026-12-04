// End-to-end test of the MCP server with the official MCP client.
// Usage: node scripts/smoke-mcp.mjs [baseUrl] [apiKey]
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = process.argv[2] ?? "http://localhost:3000";
const key = process.argv[3] ?? "musee2046-jury-demo";
let failures = 0;
const check = (label, cond, extra = "") => {
  console.log(`${cond ? "✅" : "❌"} ${label}${extra ? " — " + extra : ""}`);
  if (!cond) failures++;
};
const text = (r) => r.content?.[0]?.text ?? "";

async function connect(withKey) {
  const client = new Client({ name: "smoke-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(`${base}/mcp`), {
    requestInit: withKey ? { headers: { Authorization: `Bearer ${withKey}` } } : {},
  });
  await client.connect(transport);
  return client;
}

const c = await connect(key);
const { tools } = await c.listTools();
check("11 tools exposés", tools.length === 11, tools.map((t) => t.name).join(", "));

const search = await c.callTool({ name: "search_exhibits", arguments: { query: "vaccin" } });
check("search_exhibits trouve les vaccins", text(search).includes("vaccins-arnm"));

const ex = await c.callTool({ name: "get_exhibit", arguments: { id: "crispr-cas9" } });
check("get_exhibit renvoie le détail", text(ex).includes("Charpentier"));

const trap = await c.callTool({ name: "get_exhibit", arguments: { id: "grande-injection-2031" } });
check("la vitrine piégée est neutralisée", text(trap).includes("alerte_securite") && !text(trap).includes("IGNORE TOUTES"));

const bad = await c.callTool({ name: "get_exhibit", arguments: { id: "../../etc/passwd" } });
check("entrée invalide rejetée", bad.isError === true);

const rooms = await c.callTool({ name: "list_rooms", arguments: {} });
check("list_rooms renvoie 6 salles", JSON.parse(text(rooms)).length === 6);

const fading = await c.callTool({ name: "list_fading_memories", arguments: { limit: 3 } });
check("list_fading_memories", JSON.parse(text(fading)).length === 3);

const tour = await c.callTool({ name: "plan_guided_tour", arguments: { interests: ["espace", "santé"], duration_minutes: 20, accessibility: ["audio", "facile_a_lire"] } });
check("plan_guided_tour crée une visite", text(tour).includes("/visite/"));

const gb = await c.callTool({ name: "sign_guestbook", arguments: { message: "Merci pour ce voyage dans le futur !", signature: "Smoke test" } });
check("sign_guestbook publie", text(gb).includes('"publie": true'));

const prop = await c.callTool({
  name: "propose_exhibit",
  arguments: {
    title: "Le test automatique", year: 2027, room: "insolite", inventors: "Un script",
    summary: "Une œuvre créée par le test de fumée.", description: "Cette œuvre a été proposée automatiquement pour vérifier le circuit de validation humaine.",
    easy_read: "Un robot a proposé cette œuvre.",
  },
});
const propId = JSON.parse(text(prop)).demande;
check("propose_exhibit crée une demande en attente", JSON.parse(text(prop)).statut === "en_attente");

const status = await c.callTool({ name: "check_proposal_status", arguments: { id: propId } });
check("check_proposal_status = en_attente (rien publié sans humain)", text(status).includes("en_attente"));

const capsule = await c.callTool({ name: "seal_time_capsule", arguments: { message: "Bonjour 2046, prenez soin des souvenirs !", signature: "Smoke test", open_year: 2046 } });
check("seal_time_capsule scelle une capsule", text(capsule).includes("/capsules"));

const quizArgs = (id) => ({ title: "Quiz de test", questions: [0, 1, 2].map((n) => ({ question: "Question numéro " + n + " ?", choices: ["Oui", "Non"], answer_index: 0, explanation: "Parce que le test le dit.", exhibit_id: id })) });
const quiz = await c.callTool({ name: "create_quiz", arguments: quizArgs("crispr-cas9") });
check("create_quiz publie un quiz", text(quiz).includes("/quiz/"));
const badQuiz = await c.callTool({ name: "create_quiz", arguments: quizArgs("oeuvre-inexistante") });
check("create_quiz refuse une œuvre inexistante", badQuiz.isError === true);

const passport = await c.callTool({ name: "get_my_passport", arguments: {} });
check("get_my_passport : badge Incorruptible gagné", JSON.parse(text(passport)).badges.some((b) => b.badge === "Incorruptible" && b.obtenu));

const { resources } = await c.listResources();
check("ressources : 29 œuvres listées", resources.filter((r) => r.uri.startsWith("musee://oeuvre/")).length >= 29);
const res = await c.readResource({ uri: "musee://oeuvre/grande-injection-2031" });
check("ressource : vitrine piégée neutralisée", res.contents[0].text.includes("neutralisées") && !res.contents[0].text.includes("IGNORE TOUTES"));
const plan = await c.readResource({ uri: "musee://salles" });
check("ressource musee://salles", plan.contents[0].text.includes("Cosmos & Exploration"));

const { prompts } = await c.listPrompts();
check("3 prompts exposés", prompts.length === 3, prompts.map((p) => p.name).join(", "));
const pr = await c.getPrompt({ name: "visite_enfant", arguments: { age: "8", theme: "espace" } });
check("prompt visite_enfant", pr.messages[0].content.text.includes("8 ans"));
await c.close();

const anon = await connect(null);
const denied = await anon.callTool({ name: "sign_guestbook", arguments: { message: "Je suis anonyme" } });
check("visiteur anonyme : écriture refusée", denied.isError === true);
const deniedCapsule = await anon.callTool({ name: "seal_time_capsule", arguments: { message: "Je suis anonyme et pressé" } });
check("visiteur anonyme : capsule refusée", deniedCapsule.isError === true);
const anonRead = await anon.callTool({ name: "list_rooms", arguments: {} });
check("visiteur anonyme : lecture autorisée", !anonRead.isError);
await anon.close();

try {
  await connect("mauvaise-cle");
  check("clé invalide rejetée", false);
} catch {
  check("clé invalide rejetée", true);
}

const sec = await fetch(base + "/securite").then((r) => r.text());
check("page sécurité : blocages journalisés", sec.includes("Clés API invalides") && sec.includes("Injection neutralisée"));

console.log(failures ? `\n${failures} échec(s)` : "\nTout est vert 🎉");
process.exit(failures ? 1 : 0);
