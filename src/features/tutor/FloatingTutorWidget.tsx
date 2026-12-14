import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Maximize2, Minimize2, Send, Sparkles, X } from "lucide-react";
import { askTutorApi } from "@/shared/api/libraryApi";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function renderFormattedText(content: string): React.ReactNode {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
      return (
        <pre
          key={idx}
          className="my-2 p-2.5 rounded-xl bg-black/25 overflow-x-auto text-xs font-mono"
        >
          <code>{inner.trim()}</code>
        </pre>
      );
    }
    return (
      <div key={idx} className="space-y-1">
        {part.split("\n").map((line, li) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          const isBullet = /^[-*•]\s+/.test(trimmed);
          const clean = isBullet ? trimmed.replace(/^[-*•]\s+/, "") : line;
          const nodes = clean.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((tok, ti) => {
            if (tok.startsWith("**") && tok.endsWith("**")) {
              return <strong key={ti} className="font-semibold">{tok.slice(2, -2)}</strong>;
            }
            if (tok.startsWith("`") && tok.endsWith("`")) {
              return (
                <code key={ti} className="px-1 py-0.5 rounded bg-black/20 font-mono text-xs">
                  {tok.slice(1, -1)}
                </code>
              );
            }
            return tok;
          });
          return isBullet ? (
            <div key={li} className="flex items-start gap-1.5">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current opacity-80 shrink-0" />
              <span>{nodes}</span>
            </div>
          ) : (
            <p key={li}>{nodes}</p>
          );
        })}
      </div>
    );
  });
}

export const FloatingTutorWidget: React.FC = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Detect lessonId automatically if user is currently reading a lesson
  const lessonMatch = location.pathname.match(/^\/lesson\/([^/]+)/);
  const currentLessonId = lessonMatch?.[1];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (question: string, mode: "chat" | "eli12" = "chat") => {
    if (!question.trim() || loading) return;
    setError(null);
    const nextHistory: ChatMessage[] = [...messages, { role: "user", content: question }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    try {
      const reply = await askTutorApi({
        lessonId: currentLessonId,
        question,
        mode,
        history: messages,
      });
      setMessages([...nextHistory, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach AI Tutor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-16 lg:bottom-6 right-5 z-50 flex flex-col items-end gap-3">
      {/* Floating Chat Card (inspired by reference design) */}
      {open && (
        <div
          className={`flex flex-col rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl overflow-hidden transition-all duration-200 ${
            expanded
              ? "w-[92vw] sm:w-[540px] h-[76vh]"
              : "w-[90vw] sm:w-[390px] h-[540px] max-h-[75vh]"
          }`}
        >
          {/* Floating Pill Header */}
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between bg-[var(--bg)]/60">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              title={expanded ? "Compact size" : "Expand chat"}
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-[var(--bg)] border border-[var(--border)] p-0.5">
                <img src="/ai-bot.png" alt="AI Tutor" className="w-full h-full object-contain" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--success)] ring-2 ring-[var(--surface)]" />
              </span>
              <span className="font-display font-bold text-xs text-[var(--text)]">
                AI Tutor
              </span>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              title="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)] leading-relaxed">
                  {currentLessonId
                    ? "I'm reading this exact lesson with you! Ask me anything or tap below for an instant ELI12 analogy."
                    : "Ask me any Python, DSA, ML, Deep Learning, or AI Engineering question — I keep answers short and ADHD-friendly."}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      void send(
                        currentLessonId
                          ? "Explain this lesson like I'm 12 using a concrete real-world analogy."
                          : "Give me a quick 3-step roadmap to go from Python beginner to AI Engineer.",
                        currentLessonId ? "eli12" : "chat"
                      )
                    }
                    className="px-3 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent)]/35 text-[var(--accent)] text-xs font-medium hover:opacity-90 cursor-pointer"
                  >
                    {currentLessonId ? "Explain like I'm 12" : "How do I start?"}
                  </button>
                  <button
                    onClick={() =>
                      void send("Quiz me with 1 quick question to test my understanding!", "chat")
                    }
                    className="px-3 py-1.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] text-xs font-medium hover:border-[var(--accent)]/50 cursor-pointer"
                  >
                    Quick 1-question quiz
                  </button>
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div className={`flex items-end gap-2 max-w-[88%] ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  {m.role === "assistant" && (
                    <span className="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0 mb-1 p-1 shadow-sm">
                      <img src="/ai-bot.png" alt="AI" className="w-full h-full object-contain" />
                    </span>
                  )}
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-xs ${
                      m.role === "user"
                        ? "bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] rounded-br-md"
                        : "bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white rounded-bl-md"
                    }`}
                  >
                    {m.role === "assistant" ? renderFormattedText(m.content) : m.content}
                  </div>
                </div>
                {m.role === "assistant" && (
                  <span className="ml-10 -mt-2 px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[10px] font-medium text-[var(--muted)] inline-flex items-center gap-1 shadow-xs">
                    <Sparkles className="w-2.5 h-2.5 text-[var(--accent)]" /> Answered by AI
                  </span>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--muted)] animate-pulse pl-2">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" /> Thinking...
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/40 text-xs text-[var(--danger)]">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input, "chat");
            }}
            className="p-3 border-t border-[var(--border)] bg-[var(--bg)]/50 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI Tutor..."
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Bottom-Right Floating Launcher Button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative w-15 h-15 rounded-full bg-[var(--surface)] border-2 border-[var(--accent)]/60 shadow-2xl hover:scale-105 active:scale-95 transition-transform flex items-center justify-center p-2 cursor-pointer"
        aria-label="Open AI Tutor"
        title="Ask AI Tutor"
      >
        {open ? (
          <X className="w-6 h-6 text-[var(--text)]" />
        ) : (
          <img src="/ai-bot.png" alt="AI Tutor" className="w-full h-full object-contain drop-shadow-sm" />
        )}
        {!open && (
          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[var(--success)] ring-2 ring-[var(--bg)]" />
        )}
      </button>
    </div>
  );
};
