import React, { useState } from "react";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/shared/types/database";

interface LessonQuizProps {
  questions: QuizQuestion[];
  onFinish: (score: number, total: number) => void;
}

export const LessonQuiz: React.FC<LessonQuizProps> = ({ questions, onFinish }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    onFinish(score, questions.length);
  };

  return (
    <section className="ns-card p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" /> Quick Mastery Check
          </span>
          <h3 className="text-lg font-display font-bold mt-1">
            Test Your Understanding ({questions.length} questions)
          </h3>
        </div>
        {submitted && (
          <div className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-sm font-bold">
            {score} / {questions.length}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, qi) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correct_index;
          return (
            <div
              key={q.id}
              className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3"
            >
              <div className="font-medium text-sm text-[var(--text)]">
                {qi + 1}. {q.question}
              </div>
              <div className="grid gap-2">
                {q.options.map((opt, oi) => {
                  const isPicked = picked === oi;
                  const showCorrect = submitted && oi === q.correct_index;
                  const showWrong = submitted && isPicked && oi !== q.correct_index;
                  return (
                    <button
                      key={oi}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        showCorrect
                          ? "border-[var(--success)] bg-[var(--success)]/12 text-[var(--text)]"
                          : showWrong
                            ? "border-[var(--danger)] bg-[var(--danger)]/12 text-[var(--text)]"
                            : isPicked
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]/90 hover:border-[var(--accent)]/50"
                      }`}
                    >
                      <span>{opt}</span>
                      {showCorrect && <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />}
                      {showWrong && <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div
                  className={`text-xs p-3 rounded-lg ${
                    isCorrect
                      ? "bg-[var(--success)]/10 text-[var(--text)]"
                      : "bg-[var(--highlight)]/10 text-[var(--text)]"
                  }`}
                >
                  <strong>Explanation: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button
          disabled={answeredCount < questions.length}
          onClick={handleSubmit}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#0B0F14] font-semibold text-sm disabled:opacity-40 cursor-pointer"
        >
          Check Answers ({answeredCount}/{questions.length})
        </button>
      )}
    </section>
  );
};
