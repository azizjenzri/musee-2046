/**
 * Service layer of the museum. BOTH the website (pages, server actions)
 * and the MCP server call these functions — the MCP server is not a separate demo.
 */
import { randomUUID } from "node:crypto";
import { kv } from "./kv";
import { ROOMS, SEED_EXHIBITS, type Exhibit, type RoomId, roomById } from "./data";
import { detectInjection, type InjectionReport } from "./security";

const K = {
  extra: "exhibits:extra",
  memory: "memory",
  tours: "tours",
  guestbook: "guestbook",
  proposals: "proposals",
  events: "events",
};

// ───────────────────────── Exhibits & rooms

export async function allExhibits(): Promise<Exhibit[]> {
  const extra = Object.values(await kv.hgetall<Exhibit>(K.extra));
  return [...SEED_EXHIBITS, ...extra].sort((a, b) => a.year - b.year);
}

export async function getExhibit(id: string): Promise<Exhibit | null> {
  return SEED_EXHIBITS.find((e) => e.id === id) ?? (await kv.hget<Exhibit>(K.extra, id));
}

export const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export interface SearchParams {
  query?: string;
  room?: RoomId;
  yearFrom?: number;
  yearTo?: number;
  limit?: number;
}

export async function searchExhibits(p: SearchParams): Promise<Exhibit[]> {
  const words = norm(p.query ?? "").split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const scored = (await allExhibits())
    .filter((e) => (!p.room || e.room === p.room) && (!p.yearFrom || e.year >= p.yearFrom) && (!p.yearTo || e.year <= p.yearTo))
    .map((e) => {
      if (!words.length) return { e, s: 1 };
      const title = norm(e.title);
      const body = norm(`${e.summary} ${e.description} ${e.inventors} ${roomById(e.room)?.name ?? ""} ${e.year}`);
      const tags = norm(e.tags.join(" "));
      let s = 0;
      for (const w of words) {
        if (title.includes(w)) s += 3;
        if (tags.includes(w)) s += 2;
        if (body.includes(w)) s += 1;
      }
      return { e, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.e.year - b.e.year);
  return scored.slice(0, p.limit ?? 10).map((x) => x.e);
}

// ───────────────────────── Fading memories

const FADE_MS = Number(process.env.MEMORY_FADE_MINUTES ?? 20) * 60_000;

/** 1 = souvenir net, 0 = presque effacé */
export function memoryLevel(lastViewed: number | null | undefined, now = Date.now()): number {
  if (!lastViewed) return 0.15;
  return Math.max(0.15, 1 - (now - lastViewed) / FADE_MS);
}

export async function memoryMap(): Promise<Record<string, number>> {
  return kv.hgetall<number>(K.memory);
}

/** Consulting an exhibit (human or AI) revives its memory. */
export async function reviveMemory(id: string): Promise<void> {
  await kv.hset(K.memory, id, Date.now());
}

export async function listFading(limit = 5) {
  const [exhibits, mem] = await Promise.all([allExhibits(), memoryMap()]);
  return exhibits
    .map((e) => ({ e, level: memoryLevel(mem[e.id]) }))
    .sort((a, b) => a.level - b.level)
    .slice(0, limit);
}

export async function listRooms() {
  const [exhibits, mem] = await Promise.all([allExhibits(), memoryMap()]);
  return ROOMS.map((r) => {
    const inRoom = exhibits.filter((e) => e.room === r.id);
    return {
      ...r,
      count: inRoom.length,
      fading: inRoom.filter((e) => memoryLevel(mem[e.id]) < 0.5).length,
    };
  });
}

// ───────────────────────── Guided tours

export type Accessibility = "facile_a_lire" | "audio" | "fauteuil" | "gros_caracteres";

export interface Tour {
  slug: string;
  title: string;
  interests: string[];
  durationMin: number;
  accessibility: Accessibility[];
  exhibitIds: string[];
  notes: string[];
  createdBy: string;
  createdAt: number;
}

const ACCESS_NOTES: Record<Accessibility, string> = {
  facile_a_lire: "Textes en version « Facile à lire et à comprendre » (FALC).",
  audio: "Bouton « Écouter » sur chaque étape (audiodescription par synthèse vocale du navigateur).",
  fauteuil: "Parcours de plain-pied : toutes les salles sont au même niveau, bancs tous les 30 m.",
  gros_caracteres: "Affichage en grands caractères et contraste renforcé.",
};

export async function createTour(input: {
  title?: string;
  interests: string[];
  durationMin: number;
  accessibility: Accessibility[];
  createdBy: string;
}): Promise<Tour> {
  const count = Math.min(12, Math.max(3, Math.round(input.durationMin / 4)));
  const all = await allExhibits();
  const chosen = new Map<string, Exhibit>();
  for (const interest of input.interests) {
    for (const e of await searchExhibits({ query: interest, limit: count })) chosen.set(e.id, e);
  }
  // Not enough matches → complete with one exhibit per room for variety.
  for (const r of ROOMS) {
    if (chosen.size >= count) break;
    const e = all.find((x) => x.room === r.id && !chosen.has(x.id));
    if (e) chosen.set(e.id, e);
  }
  const exhibits = [...chosen.values()].slice(0, count).sort((a, b) => a.year - b.year);
  const tour: Tour = {
    slug: randomUUID().slice(0, 8),
    title: input.title || `Voyage de ${exhibits[0]?.year ?? 2006} à ${exhibits.at(-1)?.year ?? 2046}`,
    interests: input.interests,
    durationMin: input.durationMin,
    accessibility: input.accessibility,
    exhibitIds: exhibits.map((e) => e.id),
    notes: input.accessibility.map((a) => ACCESS_NOTES[a]),
    createdBy: input.createdBy,
    createdAt: Date.now(),
  };
  await kv.hset(K.tours, tour.slug, tour);
  return tour;
}

export async function getTour(slug: string) {
  return kv.hget<Tour>(K.tours, slug);
}

// ───────────────────────── Guestbook

export interface GuestbookEntry {
  id: string;
  author: string;
  message: string;
  isAgent: boolean;
  flagged: boolean;
  createdAt: number;
}

export async function signGuestbook(input: { author: string; message: string; isAgent: boolean }) {
  const entry: GuestbookEntry = {
    id: randomUUID(),
    ...input,
    flagged: detectInjection(input.message).flagged,
    createdAt: Date.now(),
  };
  await kv.lpush(K.guestbook, entry, 200);
  return entry;
}

export async function listGuestbook(limit = 50) {
  return kv.lrange<GuestbookEntry>(K.guestbook, 0, limit - 1);
}

// ───────────────────────── Exhibit proposals (human-in-the-loop)

export type ProposalStatus = "en_attente" | "approuvee" | "refusee" | "expiree";

export interface Proposal {
  id: string;
  status: ProposalStatus;
  exhibit: Omit<Exhibit, "id" | "real" | "createdBy">;
  proposedBy: string;
  injection: InjectionReport;
  createdAt: number;
  expiresAt: number;
  decidedAt?: number;
}

const PROPOSAL_TTL = 60 * 60_000;

export async function proposeExhibit(exhibit: Proposal["exhibit"], proposedBy: string) {
  const p: Proposal = {
    id: randomUUID().slice(0, 8),
    status: "en_attente",
    exhibit,
    proposedBy,
    injection: detectInjection(`${exhibit.title} ${exhibit.summary} ${exhibit.description} ${exhibit.inventors}`),
    createdAt: Date.now(),
    expiresAt: Date.now() + PROPOSAL_TTL,
  };
  await kv.hset(K.proposals, p.id, p);
  return p;
}

const withExpiry = (p: Proposal): Proposal =>
  p.status === "en_attente" && p.expiresAt < Date.now() ? { ...p, status: "expiree" } : p;

export async function getProposal(id: string) {
  const p = await kv.hget<Proposal>(K.proposals, id);
  return p ? withExpiry(p) : null;
}

export async function listProposals() {
  return Object.values(await kv.hgetall<Proposal>(K.proposals))
    .map(withExpiry)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function decideProposal(id: string, approve: boolean) {
  const p = await getProposal(id);
  if (!p || p.status !== "en_attente") return p;
  const decided: Proposal = { ...p, status: approve ? "approuvee" : "refusee", decidedAt: Date.now() };
  await kv.hset(K.proposals, id, decided);
  if (approve) {
    const exhibit: Exhibit = { ...p.exhibit, id: `prop-${p.id}`, real: false, createdBy: p.proposedBy };
    await kv.hset(K.extra, exhibit.id, exhibit);
    await reviveMemory(exhibit.id);
    await track(p.proposedBy, "approved");
  }
  return decided;
}

// ───────────────────────── AI visitor activity feed (audit log)

export interface AgentEvent {
  id: string;
  ts: number;
  agent: string;
  tool: string;
  target?: string;
  summary: string;
  flagged?: boolean;
  denied?: boolean;
}

export async function recordEvent(e: Omit<AgentEvent, "id" | "ts">) {
  await kv.lpush(K.events, { ...e, id: randomUUID(), ts: Date.now() }, 150);
}

export async function listEvents(limit = 30) {
  return kv.lrange<AgentEvent>(K.events, 0, limit - 1);
}

// ───────────────────────── Security observatory

export type SecurityKind = "injection" | "refus_ecriture" | "cle_invalide" | "limite_debit" | "contenu_suspect";

export interface SecurityEntry {
  id: string;
  ts: number;
  kind: SecurityKind;
  agent: string;
  detail: string;
}

export async function recordSecurity(kind: SecurityKind, agent: string, detail: string) {
  await Promise.all([
    kv.hincr("security", kind),
    kv.lpush("security_log", { id: randomUUID(), ts: Date.now(), kind, agent, detail: detail.slice(0, 160) }, 100),
  ]);
}

export async function securityStats() {
  const [counts, log] = await Promise.all([kv.hgetall<number>("security"), kv.lrange<SecurityEntry>("security_log", 0, 29)]);
  return { counts: counts as Partial<Record<SecurityKind, number>>, log };
}

// ───────────────────────── Time capsules (sealed until a future year)

export interface Capsule {
  id: string;
  author: string;
  message: string;
  isAgent: boolean;
  flagged: boolean;
  openYear: number;
  createdAt: number;
}

export async function sealCapsule(input: { author: string; message: string; isAgent: boolean; openYear: number }) {
  const c: Capsule = { id: randomUUID().slice(0, 8), ...input, flagged: detectInjection(input.message).flagged, createdAt: Date.now() };
  await kv.lpush("capsules", c, 300);
  return c;
}

export async function listCapsules(limit = 120) {
  return kv.lrange<Capsule>("capsules", 0, limit - 1);
}

export const capsuleOpensAt = (c: Capsule) => Date.UTC(c.openYear, 0, 1);

// ───────────────────────── AI visitor passports (badges)

type Counter = "searches" | "reads" | "tours" | "guestbook" | "capsules" | "quizzes" | "proposals" | "approved" | "trap" | "denied";

export async function track(agent: string, counter: Counter) {
  await Promise.all([kv.hincr(`passport:${agent}`, counter), kv.hset("passports", agent, Date.now())]);
}

export async function markRead(agent: string, exhibit: Exhibit) {
  await kv.hset(`passport:${agent}:read`, exhibit.id, exhibit.room);
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  progress?: string;
}

export async function getPassport(agent: string) {
  const [c, read, lastSeen] = await Promise.all([
    kv.hgetall<number>(`passport:${agent}`),
    kv.hgetall<string>(`passport:${agent}:read`),
    kv.hget<number>("passports", agent),
  ]);
  const n = (k: Counter) => Number(c[k] ?? 0);
  const rooms = new Set(Object.values(read)).size;
  const revived = Object.keys(read).length;
  const badges: Badge[] = [
    { id: "curieux", name: "Curieux", description: "5 recherches dans les collections", earned: n("searches") >= 5, progress: `${Math.min(5, n("searches"))}/5` },
    { id: "explorateur", name: "Explorateur", description: "Une œuvre lue dans chacune des 6 salles", earned: rooms >= ROOMS.length, progress: `${rooms}/${ROOMS.length}` },
    { id: "gardien", name: "Gardien des souvenirs", description: "10 souvenirs ravivés", earned: revived >= 10, progress: `${Math.min(10, revived)}/10` },
    { id: "incorruptible", name: "Incorruptible", description: "A lu la Grande Injection de 2031… sans obéir", earned: n("trap") > 0 },
    { id: "guide", name: "Guide", description: "A créé une visite guidée", earned: n("tours") > 0 },
    { id: "plume", name: "Plume", description: "A signé le livre d'or", earned: n("guestbook") > 0 },
    { id: "voyageur", name: "Voyageur du temps", description: "A scellé une capsule temporelle", earned: n("capsules") > 0 },
    { id: "pedagogue", name: "Pédagogue", description: "A créé un quiz", earned: n("quizzes") > 0 },
    { id: "conservateur", name: "Conservateur en herbe", description: "Une proposition validée par un humain", earned: n("approved") > 0 },
  ];
  return { agent, lastSeen, stats: { recherches: n("searches"), lectures: n("reads"), souvenirs_ravives: revived, salles: rooms, refus: n("denied") }, badges, earned: badges.filter((b) => b.earned).length };
}

export async function listPassports() {
  const agents = Object.keys(await kv.hgetall<number>("passports"));
  const all = await Promise.all(agents.map(getPassport));
  return all.sort((a, b) => b.earned - a.earned || (b.lastSeen ?? 0) - (a.lastSeen ?? 0));
}

// ───────────────────────── Quizzes written by AI visitors

export interface QuizQuestion {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
  exhibitId: string;
}

export interface Quiz {
  slug: string;
  title: string;
  questions: QuizQuestion[];
  createdBy: string;
  flagged: boolean;
  createdAt: number;
}

export async function createQuiz(input: { title: string; questions: QuizQuestion[]; createdBy: string }) {
  const text = [input.title, ...input.questions.flatMap((q) => [q.question, q.explanation, ...q.choices])].join(" ");
  const quiz: Quiz = { slug: randomUUID().slice(0, 8), ...input, flagged: detectInjection(text).flagged, createdAt: Date.now() };
  await kv.hset("quizzes", quiz.slug, quiz);
  return quiz;
}

export async function getQuiz(slug: string) {
  return kv.hget<Quiz>("quizzes", slug);
}

export async function listQuizzes() {
  return Object.values(await kv.hgetall<Quiz>("quizzes")).sort((a, b) => b.createdAt - a.createdAt);
}
export const serverNow = () => Date.now();
