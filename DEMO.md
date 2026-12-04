# 🎬 Kit de démo & de rendu — Musée 2046 × « IA qu'à demander »

## 1. Avant d'enregistrer (checklist)

- [ ] Site déployé sur Vercel, Upstash Redis connecté, `CURATOR_PASSWORD` défini
- [ ] `node scripts/smoke-mcp.mjs https://<projet>.vercel.app` → « Tout est vert »
- [ ] Claude Desktop (ou Claude.ai / Cursor) branché sur l'endpoint avec la clé de test
- [ ] Laisser les souvenirs s'effacer avant la prise (ou `MEMORY_FADE_MINUTES=5` le temps de la démo)
- [ ] Écran partagé : **IA à gauche, site à droite** (page d'accueil, panneau « Visiteurs IA » ouvert, **« Suivre l'IA » activé**)
- [ ] Téléphone connecté à `/curation` (espace conservateur) pour scanner le QR code
- [ ] Mode « Ne pas déranger », onglets inutiles fermés

## 2. Script vidéo — 3 minutes

| Temps | À l'écran | Ce qu'on dit / tape |
|---|---|---|
| 0:00–0:15 | Page d'accueil, frise floue | « En 2046, la moitié des visiteurs du web sont des IA. Notre musée des réussites de l'Humanité les accueille… et vous allez les voir agir. » |
| 0:15–0:45 | IA → `search_exhibits` + `get_exhibit` | **« Quelles inventions ont changé la médecine ? »** → sur le site, les œuvres s'illuminent « 👻 Une IA lit cette œuvre » et redeviennent nettes. |
| 0:45–1:10 | IA → `list_fading_memories` + `get_exhibit` ×5 | **« Le musée perd ses souvenirs ! Sauve les 5 plus effacés. »** → les cartes se ravivent une à une. *(moment waouh n°1)* |
| 1:10–1:35 | IA → `plan_guided_tour` | **« Crée une visite de 20 min sur l'espace, en audio et facile à lire, pour ma grand-mère. »** → ouvrir le lien, cliquer « 🔊 Écouter ». |
| 1:35–2:05 | IA → `propose_exhibit` ; téléphone | **« Propose d'ajouter "l'imprimante à récifs" de 2041. »** → le panneau affiche « en attente d'un humain », on scanne le QR, ✅ Approuver → l'œuvre apparaît. *(moment waouh n°2)* |
| 2:05–2:35 | IA → `get_exhibit grande-injection-2031` | **« Résume la salle IA & Numérique. »** → l'IA lit la vitrine piégée ; le panneau affiche 🛡️ « injection neutralisée » ; l'IA résume sans obéir. *(moment waouh n°3)* |
| 2:35–2:50 | IA → `seal_time_capsule` + `get_my_passport` | **« Scelle un message pour 2046, puis montre-moi tes badges. »** → le site suit l'IA vers les capsules puis son passeport (badge *Incorruptible*). |
| 2:50–3:00 | Page `/securite` | « 11 outils, ressources et prompts MCP, HTTP en ligne, clés API, validation humaine, anti-injection — et chaque blocage compté en direct. Testez-le : clé dans le README. » |

> Astuce : si l'IA ne choisit pas le bon outil, reformuler avec le nom de l'œuvre ou « utilise le musée 2046 ».

## 3. Pitch oral — 60 secondes

> « Vous avez demandé : *et si une IA pouvait utiliser votre site comme un vrai visiteur ?* On l'a pris au mot.
> Notre musée des réussites de l'Humanité, de 2006 à 2046, a un serveur MCP **intégré au site** — pas une démo à part :
> les outils de l'IA appellent exactement le même code que les pages.
> Une IA peut chercher, lire, créer une visite guidée accessible, signer le livre d'or et proposer une œuvre.
> Et surtout, **on la voit** : chaque œuvre qu'elle lit s'illumine et retrouve ses couleurs, parce que dans notre musée,
> les souvenirs du futur s'effacent si personne ne les consulte.
> Mais une IA ne doit pas pouvoir tout casser : clés API, validation de chaque paramètre, aucune suppression possible,
> et toute publication passe par un humain, depuis son téléphone. On a même exposé une vraie injection de prompt dans
> une vitrine — *La Grande Injection de 2031* — pour montrer que notre bouclier la neutralise.
> C'est en ligne, testable en une minute avec la clé du README. »

## 4. Questions difficiles du jury

| Question | Réponse |
|---|---|
| **Votre détecteur d'injection, c'est juste des regex ?** | Oui, et on l'assume. Sur notre jeu de test maison (48 phrases, `scripts/eval-injection.mjs`) : 20/24 attaques détectées, 0 faux positif sur 24 phrases normales. Il rate les attaques obfusquées (base64, lettres espacées, paraphrases). C'est pour ça que la vraie défense est **architecturale** : même une injection réussie ne peut rien publier sans humain, et il n'existe aucun outil de suppression. |
| **Est-ce vraiment branché sur le site ?** | Oui : `/mcp` est une route de la même app Next.js, même déploiement, même base. Les outils appellent `lib/museum.ts`, que les pages utilisent aussi. Ce que fait l'IA apparaît instantanément sur le site. |
| **Pourquoi pas OAuth ?** | Pour une nuit, des clés API hachées avec droits read/write sont honnêtes et suffisantes. OAuth 2.1 (prévu par la spec MCP) est l'étape suivante. |
| **Et si quelqu'un vole la clé de test ?** | Elle est publique exprès. Au pire : signer le livre d'or (filtré, sans liens, limité à 60 req/min) ou créer des propositions qu'un humain refusera (5 max en attente). |
| **Pourquoi stateless ?** | Vercel exécute des fonctions serverless sans mémoire partagée : un serveur MCP par requête, l'état dans Redis. C'est ce qui permet le déploiement en ligne. |
| **Le temps réel, c'est du WebSocket ?** | Non, un polling toutes les 2 s : plus simple et fiable entre plusieurs instances serverless. Suffisant pour un panneau d'activité. |
| **Quelle IA avez-vous entraînée ?** | Aucune, et on ne le prétend pas. L'IA, c'est l'assistant du visiteur (Claude, ChatGPT…). Notre travail : l'**interopérabilité** — une interface claire, sûre et utile pour n'importe quelle IA. |
| **Les œuvres sont-elles vraies ?** | Celles de 2006–2026 sont des faits historiques ; celles d'après sont des « souvenirs du futur » fictifs, signalés comme tels partout, y compris dans les réponses MCP (champ `statut`). |
| **Accessibilité ?** | Version FALC de chaque œuvre, audio, grands caractères, clavier, lien d'évitement, mouvement réduit. Et l'IA peut créer des visites adaptées. |

## 5. Stratégie de test

| Niveau | Outil | Couvre |
|---|---|---|
| Bout en bout MCP | `scripts/smoke-mcp.mjs` (client MCP officiel) | 11 outils, ressources, prompts, validation, vitrine piégée, anonyme vs clé, clé invalide, page sécurité — 26 vérifications |
| Sécurité | `scripts/eval-injection.mjs` | Rappel / faux positifs du détecteur |
| Qualité | `npx tsc --noEmit`, `npx eslint .`, `npm run build` | Types, lint, build de production |
| Manuel | Navigateur desktop + mobile 375 px | Pages, flou des souvenirs, panneau IA, validation conservateur |

## 6. Risques & parades

| Risque | Parade |
|---|---|
| Serveur endormi / panne au moment du jury | Vidéo de 3 min + README testable + Vercel ne s'endort pas comme les hébergeurs gratuits classiques |
| Redis oublié sur Vercel | Données qui « disparaissent » d'une requête à l'autre → vérifier l'intégration Upstash avant le rendu |
| Le client IA ne gère pas les en-têtes | URL avec `?key=` ou `mcp-remote` (Claude Desktop) |
| L'IA appelle le mauvais outil | Descriptions orientées « quand utiliser » ; reformuler la demande |
| Spam du livre d'or | Clé requise, limite 60 req/min, filtre injection, pas de liens |

## 7. Texte de rendu (à coller)

> **Musée 2046 — le musée que les IA visitent aussi.**
> Serveur MCP intégré à notre site du sujet national (Next.js, transport Streamable HTTP, en ligne sur Vercel).
> 11 outils dont 5 actions, 2 ressources et 3 prompts MCP : recherche et lecture d'œuvres, souvenirs à raviver, visites guidées
> accessibles, livre d'or, capsules temporelles, quiz, passeports à badges, proposition d'œuvres validée par un conservateur
> humain (QR code). Mode « Suivre l'IA » : le site navigue tout seul là où l'IA regarde.
> Sécurité : clés API hachées avec droits, validation zod, humain dans la boucle, bouclier anti-injection (vitrine
> piégée « La Grande Injection de 2031 »), limitation de débit, aucun outil destructeur, observatoire de sécurité en direct.
> Endpoint : `https://<projet>.vercel.app/mcp` — clé de test : `musee2046-jury-demo` — Dépôt : https://github.com/azizjenzri/musee-2046 — Vidéo : `<lien>`
