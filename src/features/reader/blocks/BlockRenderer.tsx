import React from "react";
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Code2,
  Cpu,
  Flame,
  Info,
  Lightbulb,
  ListChecks,
  Sparkles,
  Table2,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LessonBlock } from "@/shared/types/blocks";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { renderBionicText } from "@/shared/lib/bionic";
import { MermaidView } from "./MermaidView";
import { CodeView } from "./CodeView";
import { FormulaView } from "./FormulaView";
import { PracticeView } from "./PracticeView";
import { WidgetRenderer } from "../widgets/WidgetRegistry";

interface BlockRendererProps {
  block: LessonBlock;
  isSpoken?: boolean;
  onBookmark?: (blockId: string, preview: string) => void;
}

const CHART_COLORS = ["#2DD4BF", "#F5B642", "#60A5FA", "#A78BFA", "#FB7185"];

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  isSpoken = false,
  onBookmark,
}) => {
  const bionic = useReaderStore((s) => s.bionicReading);
  const t = (text: string) => renderBionicText(text, bionic);

  const wrapperClass = `relative rounded-2xl border transition-all ${
    isSpoken
      ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30 bg-[var(--accent-soft)]"
      : "border-[var(--border)] bg-[var(--surface)]"
  }`;

  const renderBookmarkBtn = (preview: string) =>
    onBookmark ? (
      <button
        onClick={() => onBookmark(block.id, preview)}
        className="opacity-60 hover:opacity-100 p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--highlight)] transition-opacity cursor-pointer"
        title="Bookmark or add note to this block"
      >
        <Bookmark className="w-3.5 h-3.5" />
      </button>
    ) : null;

  switch (block.type) {
    case "tldr":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 border-l-4 border-l-[var(--accent)]`}>
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Zap className="w-3.5 h-3.5" /> TL;DR
            </span>
            {renderBookmarkBtn(block.summary[0] ?? "TL;DR")}
          </div>
          <ul className="space-y-2 mb-4">
            {block.summary.map((line, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[var(--text)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2.5 shrink-0" />
                <span>{t(line)}</span>
              </li>
            ))}
          </ul>
          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm">
            <span className="font-semibold text-[var(--highlight)]">Why this matters: </span>
            <span className="text-[var(--text)]">{t(block.whyItMatters)}</span>
          </div>
        </section>
      );

    case "intuition":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--highlight)]">
              <Lightbulb className="w-3.5 h-3.5" /> Intuition First
            </span>
            {renderBookmarkBtn(block.title)}
          </div>
          <h3 className="text-lg font-display font-bold mb-3">{block.title}</h3>
          <div className="p-4 rounded-xl bg-[var(--highlight)]/10 border border-[var(--highlight)]/30 mb-3 text-sm">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--highlight)] mb-1">
              Real-World Analogy
            </div>
            <p className="text-[var(--text)]">{t(block.analogy)}</p>
          </div>
          <p className="text-[var(--text)]/90">{t(block.explanation)}</p>
        </section>
      );

    case "concept_cards":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              {block.title ?? "Key Concepts"}
            </h3>
            {renderBookmarkBtn(block.title ?? "Key Concepts")}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {block.cards.map((card, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-[var(--accent)]">
                    {card.term}
                  </span>
                  {card.isExtraContext && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--highlight)]/15 text-[var(--highlight)]">
                      Extra context
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text)]/90">{t(card.definition)}</p>
                {card.memoryHook && (
                  <p className="text-xs text-[var(--muted)] italic pt-1">
                    Hook: {card.memoryHook}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      );

    case "prose":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 space-y-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {block.heading && (
                <h3 className="text-lg font-display font-bold">{block.heading}</h3>
              )}
              {block.isExtraContext && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--highlight)]/15 text-[var(--highlight)]">
                  Extra context
                </span>
              )}
            </div>
            {renderBookmarkBtn(block.heading ?? "Explanation")}
          </div>
          {block.paragraphs?.map((p, i) => (
            <p key={i} className="text-[var(--text)]/90">
              {t(p)}
            </p>
          ))}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="space-y-2 pl-1">
              {block.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[var(--text)]/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2.5 shrink-0" />
                  <span>{t(b)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      );

    case "steps":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-bold flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-[var(--accent)]" />
              {block.title}
            </h3>
            {renderBookmarkBtn(block.title)}
          </div>
          <ol className="space-y-3">
            {block.steps.map((step, i) => (
              <li
                key={i}
                className="flex gap-3.5 p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              >
                <span className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="font-semibold text-sm text-[var(--text)]">{step.title}</div>
                  <p className="text-sm text-[var(--muted)]">{t(step.detail)}</p>
                  {step.codeHint && (
                    <code className="inline-block mt-1 text-xs font-mono px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)]">
                      {step.codeHint}
                    </code>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      );

    case "table":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-display font-bold flex items-center gap-2">
              <Table2 className="w-4 h-4 text-[var(--accent)]" />
              {block.title ?? "Comparison"}
            </h3>
            {renderBookmarkBtn(block.title ?? "Table")}
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg)] border-b border-[var(--border)]">
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i} className="px-4 py-2.5 font-semibold text-xs uppercase tracking-wider text-[var(--muted)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {block.rows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-[var(--bg)]/60">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-2.5 text-[var(--text)]/90">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && (
            <p className="text-xs text-[var(--muted)] mt-2.5">{block.caption}</p>
          )}
        </section>
      );

    case "callout": {
      const styles = {
        tip: { border: "border-[var(--accent)]/40", bg: "bg-[var(--accent)]/8", icon: Lightbulb, color: "text-[var(--accent)]" },
        warning: { border: "border-[var(--highlight)]/40", bg: "bg-[var(--highlight)]/10", icon: AlertTriangle, color: "text-[var(--highlight)]" },
        common_mistake: { border: "border-[var(--danger)]/40", bg: "bg-[var(--danger)]/10", icon: Flame, color: "text-[var(--danger)]" },
        analogy: { border: "border-purple-400/40", bg: "bg-purple-500/10", icon: Sparkles, color: "text-purple-400" },
        extra_context: { border: "border-sky-400/40", bg: "bg-sky-500/10", icon: Info, color: "text-sky-400" },
      }[block.variant];
      const Icon = styles.icon;
      return (
        <section className={`rounded-2xl border p-4 sm:p-5 ${styles.border} ${styles.bg}`}>
          <div className="flex items-start gap-3">
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${styles.color}`} />
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between">
                <div className={`font-display font-semibold text-sm ${styles.color}`}>
                  {block.title}
                </div>
                {renderBookmarkBtn(block.title)}
              </div>
              <p className="text-sm text-[var(--text)]/90">{t(block.body)}</p>
            </div>
          </div>
        </section>
      );
    }

    case "mermaid":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-display font-bold">{block.title}</h3>
            {renderBookmarkBtn(block.title)}
          </div>
          <MermaidView diagram={block.diagram} />
          {block.caption && (
            <p className="text-xs text-[var(--muted)] text-center mt-2">{block.caption}</p>
          )}
        </section>
      );

    case "chart":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-bold">{block.title}</h3>
            {renderBookmarkBtn(block.title)}
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {block.chartType === "bar" ? (
                <BarChart data={block.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey={block.xKey} stroke="var(--muted)" fontSize={12} />
                  <YAxis stroke="var(--muted)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", borderRadius: 12 }} />
                  <Legend />
                  {block.series.map((s, i) => (
                    <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} radius={[6, 6, 0, 0]} />
                  ))}
                </BarChart>
              ) : block.chartType === "area" ? (
                <AreaChart data={block.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey={block.xKey} stroke="var(--muted)" fontSize={12} />
                  <YAxis stroke="var(--muted)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", borderRadius: 12 }} />
                  <Legend />
                  {block.series.map((s, i) => (
                    <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} fill={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.2} />
                  ))}
                </AreaChart>
              ) : (
                <LineChart data={block.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey={block.xKey} stroke="var(--muted)" fontSize={12} />
                  <YAxis stroke="var(--muted)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", borderRadius: 12 }} />
                  <Legend />
                  {block.series.map((s, i) => (
                    <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2.5} dot={{ r: 3 }} />
                  ))}
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
          {block.caption && (
            <p className="text-xs text-[var(--muted)] text-center mt-2">{block.caption}</p>
          )}
        </section>
      );

    case "formula":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-bold">{block.title ?? "Formula"}</h3>
            {renderBookmarkBtn(block.title ?? "Formula")}
          </div>
          <FormulaView latex={block.latex} />
          <p className="text-sm text-[var(--accent)] font-medium">
            In plain English: <span className="text-[var(--text)] font-normal">{t(block.plainEnglish)}</span>
          </p>
          {block.variables && block.variables.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-2 pt-1">
              {block.variables.map((v, i) => (
                <div key={i} className="text-xs flex items-center gap-2 p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <code className="font-mono font-bold text-[var(--highlight)]">{v.symbol}</code>
                  <span className="text-[var(--muted)]">{v.meaning}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      );

    case "code":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-bold flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[var(--accent)]" />
              {block.title}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)]">
                {block.language}
              </span>
              {renderBookmarkBtn(block.title)}
            </div>
          </div>
          <CodeView code={block.code} language={block.language} />
          {block.lineExplanations.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Line-by-Line Walkthrough
              </div>
              {block.lineExplanations.map((le, i) => (
                <div key={i} className="text-xs flex items-start gap-2.5 p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <code className="font-mono text-[var(--accent)] shrink-0">L{le.lines}</code>
                  <span className="text-[var(--text)]/90">{le.explanation}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      );

    case "widget":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 space-y-3 border-[var(--accent)]/35`}>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Cpu className="w-3.5 h-3.5" /> Interactive Lab
            </span>
            {renderBookmarkBtn(block.title)}
          </div>
          <h3 className="text-base font-display font-bold">{block.title}</h3>
          <p className="text-xs text-[var(--muted)]">{block.prompt}</p>
          <WidgetRenderer widgetId={block.widgetId} />
        </section>
      );

    case "cheat_sheet":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 bg-gradient-to-br from-[var(--surface)] to-[var(--bg)]`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-display font-bold text-[var(--highlight)]">
              {block.title}
            </h3>
            {renderBookmarkBtn(block.title)}
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {block.items.map((item, i) => (
              <div key={i} className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                <div className="text-xs font-mono font-semibold text-[var(--accent)]">{item.label}</div>
                <div className="text-sm text-[var(--text)] mt-0.5">{item.value}</div>
              </div>
            ))}
          </div>
        </section>
      );

    case "practice":
      return (
        <section className={`${wrapperClass} p-5 sm:p-6 border-[var(--success)]/35`}>
          <PracticeView
            title={block.title}
            task={block.task}
            hint={block.hint}
            solutionCode={block.solutionCode}
            language={block.language}
          />
        </section>
      );

    case "source_ref":
      return (
        <footer className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)]">
          <span className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
            Source: <strong className="text-[var(--text)]">{block.bookTitle}</strong> · {block.chapterTitle}
          </span>
          <span className="font-mono">
            pp. {block.startPage}–{block.endPage}
          </span>
        </footer>
      );

    default:
      return null;
  }
};
