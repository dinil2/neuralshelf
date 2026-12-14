import React, { useEffect, useState } from "react";
import { codeToHtml } from "shiki";
import { Check, Copy } from "lucide-react";
import { useReaderStore } from "@/shared/store/useReaderStore";

interface CodeViewProps {
  code: string;
  language: string;
}

export const CodeView: React.FC<CodeViewProps> = ({ code, language }) => {
  const theme = useReaderStore((s) => s.theme);
  const [html, setHtml] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    codeToHtml(code, {
      lang: language || "python",
      theme: theme === "dark" ? "github-dark-default" : "github-light-default",
    })
      .then((res) => {
        if (active) setHtml(res);
      })
      .catch(() => {
        if (active) setHtml("");
      });
    return () => {
      active = false;
    };
  }, [code, language, theme]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative group">
      <button
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-lg bg-[var(--surface)]/90 border border-[var(--border)] text-[11px] font-mono text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1 cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
      {html ? (
        <div
          className="rounded-xl overflow-x-auto text-[13px] leading-relaxed [&_pre]:p-4 [&_pre]:m-0 [&_pre]:rounded-xl"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] overflow-x-auto text-[13px] font-mono">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
};
