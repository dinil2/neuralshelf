import React, { useMemo } from "react";
import katex from "katex";

export const FormulaView: React.FC<{ latex: string }> = ({ latex }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      className="overflow-x-auto py-3 px-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
