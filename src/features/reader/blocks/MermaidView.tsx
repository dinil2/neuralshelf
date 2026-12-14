import React, { useEffect, useId, useState } from "react";
import mermaid from "mermaid";
import { useReaderStore } from "@/shared/store/useReaderStore";

interface MermaidViewProps {
  diagram: string;
}

export const MermaidView: React.FC<MermaidViewProps> = ({ diagram }) => {
  const theme = useReaderStore((s) => s.theme);
  const uid = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === "dark" ? "dark" : "default",
      securityLevel: "loose",
      fontFamily: "Inter, system-ui, sans-serif",
    });

    mermaid
      .render(`ns-mermaid-${uid}-${theme}`, diagram)
      .then(({ svg: rendered }) => {
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Diagram render error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [diagram, theme, uid]);

  if (error) {
    return (
      <pre className="text-xs font-mono p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] overflow-x-auto text-[var(--muted)]">
        {diagram}
      </pre>
    );
  }

  return (
    <div
      className="overflow-x-auto py-2 flex justify-center [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
