import React, { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lightbulb, Terminal } from "lucide-react";
import { CodeView } from "./CodeView";

interface PracticeViewProps {
  title: string;
  task: string;
  hint?: string;
  solutionCode: string;
  language: string;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  title,
  task,
  hint,
  solutionCode,
  language,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--success)]">
          <Terminal className="w-3.5 h-3.5" /> Build It Yourself (5-Min Challenge)
        </span>
        <button
          onClick={() => setDone((d) => !d)}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
            done
              ? "bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]"
              : "bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {done ? "Built!" : "Mark Built"}
        </button>
      </div>

      <h3 className="text-base font-display font-bold">{title}</h3>
      <p className="text-sm text-[var(--text)]/90 leading-relaxed">{task}</p>

      <div className="flex flex-wrap gap-2 pt-1">
        {hint && (
          <button
            onClick={() => setShowHint((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--highlight)] flex items-center gap-1.5 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" /> {showHint ? "Hide Hint" : "Need a Hint?"}
          </button>
        )}
        <button
          onClick={() => setShowSolution((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
        >
          {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showSolution ? "Hide Solution" : "Reveal Reference Solution"}
        </button>
      </div>

      {showHint && hint && (
        <div className="p-3 rounded-xl bg-[var(--highlight)]/10 border border-[var(--highlight)]/30 text-xs text-[var(--text)]">
          <strong>Hint: </strong>
          {hint}
        </div>
      )}

      {showSolution && <CodeView code={solutionCode} language={language} />}
    </div>
  );
};
