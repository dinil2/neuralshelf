import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { askTutorApi } from "@/shared/api/libraryApi";

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  lessonId: string;
  lessonTitle: string;
  initialEli12?: boolean;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

/** Lightweight safe Markdown formatter for Tutor replies (code fences, inline code, bold, bullets). */
function renderTutorMessage(content: string): React.ReactNode {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
      return (
        <pre
          key={idx}
          className="my-2 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] overflow-x-auto text-xs font-mono text-[var(--accent)]"
        >
          <code>{inner.trim()}</code>
        </pre>
      );
    }

    const lines = part.split("\n");
    return (
      <div key={idx} className="space-y-1.5">
        {lines.map((line, li) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          const isBullet = /^[-*•]\s+/.test(trimmed);
          const cleanLine = isBullet ? trimmed.replace(/^[-*•]\s+/, "") : line;

          const tokens = cleanLine.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((tok, ti) => {
            if (tok.startsWith("**") && tok.endsWith("**")) {
              return <strong key={ti} className="font-semibold text-[var(--text)]">{tok.slice(2, -2)}</strong>;
            }
            if (tok.startsWith("`") && tok.endsWith("`")) {
              return (
                <code
                  key={ti}
                  className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-[var(--accent)]"
                >
                  {tok.slice(1, -1)}
                </code>
              );
            }
            return tok;
          });

          if (isBullet) {
            return (
              <div key={li} className="flex items-start gap-2 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0" />
                <span>{tokens}</span>
              </div>
            );
          }
          return <p key={li}>{tokens}</p>;
        })}
      </div>
    );
  });
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  open,
  onClose,
  lessonId,
  lessonTitle,
  initialEli12 = false,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (question: string, mode: "chat" | "eli12" = "chat") => {
    if (!question.trim() || loading) return;
    setError(null);
    const nextHistory: Message[] = [...messages, { role: "user", content: question }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    try {
      const reply = await askTutorApi({
        lessonId,
        question,
        mode,
        history: messages,
      });
      setMessages([...nextHistory, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach tutor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && initialEli12 && messages.length === 0) {
      void sendMessage(
        `I'm stuck on "${lessonTitle}". Please explain the core idea like I'm 12 with a simple analogy.`,
        "eli12"
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialEli12]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-[var(--surface)] border-l border-[var(--border)] h-full flex flex-col shadow-2xl">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <div className="font-display font-bold text-sm">Chapter-Aware AI Tutor</div>
              <div className="text-[11px] text-[var(--muted)] truncate max-w-[260px]">
                {lessonTitle}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="space-y-3 text-xs text-[var(--muted)]">
              <p>Ask anything about this lesson — I answer from the book content first.</p>
              <button
                onClick={() =>
                  sendMessage(
                    `Explain "${lessonTitle}" like I'm 12 using a simple analogy.`,
                    "eli12"
                  )
                }
                className="w-full text-left p-3 rounded-xl bg-[var(--highlight)]/10 border border-[var(--highlight)]/30 text-[var(--text)] hover:border-[var(--highlight)] flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[var(--highlight)] shrink-0" />
                <span>I'm stuck — explain this like I'm 12</span>
              </button>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--accent-soft)] text-[var(--text)] ml-8"
                  : "bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] mr-4"
              }`}
            >
              {m.role === "assistant" ? renderTutorMessage(m.content) : m.content}
            </div>
          ))}

          {loading && (
            <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)] animate-pulse">
              Thinking with your lesson context...
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/40 text-xs text-[var(--danger)]">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input, "chat");
          }}
          className="p-3 border-t border-[var(--border)] flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this lesson..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-3.5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
