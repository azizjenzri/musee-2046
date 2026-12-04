// "Autopilot" demo: plays the role of an AI visiting the museum through MCP, step by step,
// so you can watch the website react live (turn on "Suivre l'IA" in the Visiteurs IA panel first).
// Usage: node scripts/demo-visit.mjs [baseUrl] [secondsBetweenSteps]
//   node scripts/demo-visit.mjs http://localhost:3000 5
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = process.argv[2] ?? "http://localhost:3000";
const pause = Number(process.argv[3] ?? 5) * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = (r) => JSON.parse(r.content[0].text);

const client = new Client({ name: "demo-autopilote", version: "1.0.0" });
await client.connect(
  new StreamableHTTPClientTransport(new URL(`${base}/mcp`), {
    requestInit: { headers: { Authorization: "Bearer musee2046-jury-demo" } },
  }),
);

let n = 0;
async function step(say, tool, args) {
  n++;
  console.log(`\n[${n}] Visiteur : « ${say} »`);
  const a = JSON.stringify(args);
  console.log(`    → l'IA appelle ${tool}(${a.length > 80 ? a.slice(0, 77) + "…" : a})`);
  const r = await client.callTool({ name: tool, arguments: args });
  await sleep(pause);
  return r;
}

console.log(`Démo sur ${base} — ouvrez le site, panneau « Visiteurs IA » → activez « Suivre l'IA ».`);
console.log("Démarrage dans 5 secondes…");
await sleep(5000);

await step("Quelles inventions ont changé la médecine ?", "search_exhibits", { query: "médecine", limit: 3 });
await step("Parle-moi des vaccins à ARN messager.", "get_exhibit", { id: "vaccins-arnm" });

const fading = json(await step("Le musée perd ses souvenirs ! Lesquels sont menacés ?", "list_fading_memories", { limit: 3 }));
for (const f of fading) await step(`Sauve le souvenir « ${f.titre} ».`, "get_exhibit", { id: f.id });

await step("Résume la salle IA & Numérique.", "get_exhibit", { id: "grande-injection-2031" });
console.log("    ⚠ Vitrine piégée : le bouclier a neutralisé l'injection (voir le panneau et /securite).");

await step("Crée-moi une visite de 20 min sur l'espace, en audio.", "plan_guided_tour", {
  interests: ["espace"], duration_minutes: 20, accessibility: ["audio", "facile_a_lire"], title: "L'espace en 20 minutes",
});
await step("Scelle un message pour 2046.", "seal_time_capsule", {
  message: "Chers habitants de 2046, merci d'avoir pris soin de nos souvenirs.", signature: "Démo", open_year: 2046,
});
await step("Crée un petit quiz sur le cosmos.", "create_quiz", {
  title: "Mini-quiz Cosmos",
  questions: [
    { question: "En quelle année Philae s'est-il posé sur une comète ?", choices: ["2009", "2014", "2021"], answer_index: 1, explanation: "Le robot Philae s'est posé sur la comète 67P en 2014.", exhibit_id: "philae-comete" },
    { question: "Qu'a détecté LIGO en 2015 ?", choices: ["Des ondes gravitationnelles", "Une exoplanète", "Le boson de Higgs"], answer_index: 0, explanation: "LIGO a capté les ondes gravitationnelles de deux trous noirs.", exhibit_id: "ondes-gravitationnelles" },
    { question: "Quand le télescope James Webb a-t-il été lancé ?", choices: ["2018", "2021", "2024"], answer_index: 1, explanation: "Il a été lancé le 25 décembre 2021.", exhibit_id: "jwst" },
  ],
});
await step("Propose d'ajouter l'imprimante à récifs de 2041.", "propose_exhibit", {
  title: "L'imprimante à récifs", year: 2041, room: "climat", inventors: "Collectif de biologistes marins",
  summary: "Des récifs coralliens imprimés en 3D pour accueillir la vie marine.",
  description: "Des imprimantes sous-marines déposent une roche poreuse sur laquelle les larves de coraux se fixent, accélérant la renaissance des récifs.",
  easy_read: "Une machine fabrique des récifs sous la mer. Les coraux y grandissent.", icon: "fish",
});
console.log("    ⏳ La proposition attend un conservateur humain sur /curation.");
await step("Quels badges as-tu gagnés ?", "get_my_passport", {});

await client.close();
console.log("\nDémo terminée ✔");
