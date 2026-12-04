import Link from "next/link";
import { notFound } from "next/navigation";
import { Bot, ChevronRight, ShieldAlert } from "lucide-react";
import { QuizPlayer } from "@/components/QuizPlayer";
import { allExhibits, getQuiz } from "@/lib/museum";

export default async function QuizPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const quiz = await getQuiz(slug);
  if (!quiz) notFound();
  const titles = Object.fromEntries((await allExhibits()).map((e) => [e.id, e.title]));

  return (
    <div className="wrap" style={{ maxWidth: 820 }}>
      <nav className="crumbs" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> <ChevronRight size={14} /> <Link href="/quiz">Quiz</Link> <ChevronRight size={14} />
        <span style={{ color: "var(--text)" }}>{quiz.title}</span>
      </nav>
      <div className="section" style={{ paddingTop: 24 }}>
        <div className="rise">
          <span className="badge ai"><Bot size={12} aria-hidden="true" /> Quiz écrit par l&apos;IA « {quiz.createdBy} »</span>
          <h1 className="display" style={{ fontSize: "clamp(2.2rem,4vw,3rem)", margin: "12px 0 24px", lineHeight: 1.1 }}>{quiz.title}</h1>
        </div>
        {quiz.flagged ? (
          <div className="callout warn">
            <ShieldAlert size={22} aria-hidden="true" />
            <p style={{ margin: 0 }}>Ce quiz a été mis en quarantaine par le bouclier anti-injection.</p>
          </div>
        ) : (
          <QuizPlayer questions={quiz.questions} titles={titles} />
        )}
      </div>
    </div>
  );
}
