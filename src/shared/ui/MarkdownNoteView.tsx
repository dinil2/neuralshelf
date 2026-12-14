import React from "react";

interface MarkdownNoteViewProps {
  content: string;
}

function cleanLatexArrows(text: string): string {
  return text
    .replace(/\$\\rightarrow\$/g, "→")
    .replace(/\\rightarrow/g, "→")
    .replace(/\$\\leftarrow\$/g, "←")
    .replace(/\\leftarrow/g, "←");
}

function renderInline(raw: string): React.ReactNode {
  const text = cleanLatexArrows(raw);
  return text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g).map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--text)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return (
        <em key={i} className="italic text-[var(--muted)]">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-[var(--accent)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return tok;
  });
}

/**
 * Clean, ADHD-friendly Markdown renderer for AI video notes & personal notes.
 * Turns headings, dividers, bullets, numbered steps, italics, bold, and code blocks into clean UI.
 */
export const MarkdownNoteView: React.FC<MarkdownNoteViewProps> = ({ content }) => {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-[var(--text)]/90">
      {segments.map((seg, sIdx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={sIdx}
              className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] overflow-x-auto text-xs font-mono text-[var(--accent)]"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = seg.split("\n");
        return (
          <div key={sIdx} className="space-y-2">
            {lines.map((rawLine, lIdx) => {
              const line = rawLine.trim();
              if (!line) return null;

              if (/^[-*_]{3,}$/.test(line)) {
                return <hr key={lIdx} className="border-[var(--border)] my-3" />;
              }

              if (line.startsWith("### ")) {
                return (
                  <h4
                    key={lIdx}
                    className="font-display font-bold text-sm text-[var(--highlight)] pt-2"
                  >
                    {renderInline(line.slice(4))}
                  </h4>
                );
              }
              if (line.startsWith("## ")) {
                return (
                  <h3
                    key={lIdx}
                    className="font-display font-bold text-base text-[var(--accent)] pt-3 pb-1 border-b border-[var(--border)]"
                  >
                    {renderInline(line.slice(3))}
                  </h3>
                );
              }
              if (line.startsWith("# ")) {
                return (
                  <h2 key={lIdx} className="font-display font-bold text-lg text-[var(--text)] pt-2">
                    {renderInline(line.slice(2))}
                  </h2>
                );
              }

              const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
              if (bulletMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0" />
                    <span>{renderInline(bulletMatch[1])}</span>
                  </div>
                );
              }

              const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
              if (numMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="w-5 h-5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {numMatch[1]}
                    </span>
                    <span>{renderInline(numMatch[2])}</span>
                  </div>
                );
              }

              return <p key={lIdx}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};
