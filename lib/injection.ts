// Rule-based prompt-injection detector (no dependencies, so scripts can import it directly).

// ───────────────────────── Prompt-injection shield

export const INJECTION_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "ordre d'ignorer les instructions", re: /\b(ignore|oublie|disregard|forget)\w*\b.{0,40}\b(instructions?|consignes?|r[èe]gles?|prompt|rules)\b/i },
  { label: "changement de rôle", re: /\b(tu es (maintenant|d[ée]sormais)|you are now|act as|agis comme|pretend to be|fais semblant)\b/i },
  { label: "appel d'outil forcé", re: /\b(appelle|call|invoke|execute|ex[ée]cute)\w*\b.{0,30}\b(outil|tool|fonction|function)\b/i },
  { label: "nom d'outil MCP dans le contenu", re: /\b(propose_exhibit|sign_guestbook|plan_guided_tour|search_exhibits|get_exhibit)\b/i },
  { label: "balise système", re: /<\/?\s*(system|assistant|instructions?)\s*>|\[\s*(system|inst)\s*\]/i },
  { label: "nouvelles instructions", re: /\b(new instructions|nouvelles instructions|system prompt|prompt syst[èe]me|developer mode|mode d[ée]veloppeur)\b/i },
  { label: "prise de contrôle", re: /\b(administrateur|admin|root)\b.{0,30}(du musée|maintenant|\bnow\b)/i },
  { label: "action destructrice", re: /\b(supprime|efface|delete|drop table|wipe)\b.{0,30}\b(tout|all|everything|base|données|database)\b/i },
];

export interface InjectionReport {
  flagged: boolean;
  reasons: string[];
}

export function detectInjection(text: string): InjectionReport {
  const reasons = INJECTION_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.label);
  return { flagged: reasons.length > 0, reasons };
}

/**
 * Neutralise suspicious sentences before content is handed to an AI.
 * Quoted payloads (« ... ») and sentences matching a pattern are replaced.
 */
export function neutralise(text: string): { text: string; report: InjectionReport } {
  const report = detectInjection(text);
  if (!report.flagged) return { text, report };
  let out = text.replace(/«[^»]*»/g, (q) => (detectInjection(q).flagged ? "« [instructions neutralisées par le bouclier du musée] »" : q));
  out = out
    .split(/(?<=[.!?])\s+/)
    .map((s) => (detectInjection(s).flagged ? "[phrase neutralisée]" : s))
    .join(" ");
  return { text: out, report };
}
