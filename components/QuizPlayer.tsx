"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, PartyPopper, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/museum";

const LETTERS = ["A", "B", "C", "D"];

export function QuizPlayer({ questions, titles }: { questions: QuizQuestion[]; titles: Record<string, string> }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= questions.length;

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="panel rise" style={{ textAlign: "center", padding: 40 }}>
        <PartyPopper size={48} color="var(--gold)" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="display" style={{ fontSize: "2.4rem", margin: "12px 0 4px" }}>{score} / {questions.length}</h2>
        <p className="hand" style={{ fontSize: "1.6rem", margin: 0 }}>
          {pct === 100 ? "Mémoire parfaite !" : pct >= 60 ? "Bravo, gardien des souvenirs !" : "Le futur mérite une nouvelle visite…"}
        </p>
        <button className="btn btn-gold" style={{ marginTop: 22 }} onClick={() => { setI(0); setPicked(null); setScore(0); }}>
          <RotateCcw size={18} aria-hidden="true" /> Rejouer
        </button>
      </div>
    );
  }

  const q = questions[i];
  const answered = picked !== null;
  const choose = (k: number) => {
    if (answered) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };

  return (
    <div className="panel" key={i} style={{ padding: 30 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span className="eyebrow">Question {i + 1} / {questions.length}</span>
        <span className="muted" style={{ fontSize: ".9rem" }}>Score : {score}</span>
      </div>
      <div className="progress" aria-hidden="true"><i style={{ width: `${(i / questions.length) * 100}%` }} /></div>
      <h2 style={{ fontSize: "1.5rem", margin: "22px 0 0", lineHeight: 1.3 }} className="rise">{q.question}</h2>
      <div className="choices" role="group" aria-label="Réponses">
        {q.choices.map((c, k) => {
          const state = !answered ? "" : k === q.answer ? " right" : k === picked ? " wrong" : "";
          return (
            <button key={k} className={`choice rise${state}`} style={{ ["--d" as string]: `${0.05 * k}s` }} onClick={() => choose(k)} disabled={answered}>
              <span className="letter">{LETTERS[k]}</span> {c}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`callout ${picked === q.answer ? "ai" : "warn"} rise`} style={{ marginTop: 18 }}>
          {picked === q.answer ? <CheckCircle2 size={22} aria-hidden="true" /> : <XCircle size={22} aria-hidden="true" />}
          <div>
            <b>{picked === q.answer ? "Bonne réponse !" : "Pas tout à fait…"}</b>
            <p style={{ margin: "4px 0 8px" }} className="muted">{q.explanation}</p>
            <Link href={`/expo/${q.exhibitId}`} style={{ color: "var(--gold)", fontWeight: 600, textDecoration: "none" }}>
              Voir l&apos;œuvre « {titles[q.exhibitId] ?? q.exhibitId} » →
            </Link>
          </div>
        </div>
      )}
      {answered && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <button className="btn btn-dark" onClick={() => { setI(i + 1); setPicked(null); }} autoFocus>
            {i + 1 < questions.length ? "Question suivante" : "Voir mon score"} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
