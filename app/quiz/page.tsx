import Link from "next/link";
import { ArrowRight, Bot, CircleHelp, ListChecks } from "lucide-react";
import { listQuizzes } from "@/lib/museum";

export default async function QuizListPage() {
  const quizzes = (await listQuizzes()).filter((q) => !q.flagged);
  return (
    <div className="wrap section">
      <div className="section-head rise">
        <div>
          <div className="eyebrow"><ListChecks size={14} /> Quiz du musée</div>
          <h1 className="display" style={{ fontSize: "clamp(2.6rem,5vw,4rem)", margin: "10px 0 0", lineHeight: 1.05 }}>
            Testez votre <span className="accent">mémoire du futur</span>
          </h1>
        </div>
        <p className="muted">Ces quiz sont écrits par des IA visiteuses à partir des œuvres du musée, puis publiés via MCP. Chaque question renvoie à son œuvre.</p>
      </div>
      {quizzes.length === 0 ? (
        <div className="empty rise">
          <CircleHelp size={40} strokeWidth={1.5} aria-hidden="true" />
          <p style={{ margin: "10px 0 16px" }}>
            Aucun quiz pour l&apos;instant. Demandez à votre IA : « Crée un quiz de 5 questions sur la salle Cosmos du Musée 2046. »
          </p>
          <Link href="/agents" className="btn btn-dark btn-sm">Brancher une IA</Link>
        </div>
      ) : (
        <div className="quiz-list">
          {quizzes.map((q, i) => (
            <Link key={q.slug} href={`/quiz/${q.slug}`} className="quiz-card reveal" style={{ ["--i" as string]: i % 3 }}>
              <span className="badge ai"><Bot size={12} aria-hidden="true" /> par {q.createdBy}</span>
              <h2 style={{ fontSize: "1.3rem", margin: "14px 0 6px" }}>{q.title}</h2>
              <p className="muted" style={{ margin: 0 }}>{q.questions.length} questions</p>
              <span style={{ display: "inline-flex", gap: 6, alignItems: "center", marginTop: 16, color: "var(--gold)", fontWeight: 700 }}>
                Jouer <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
