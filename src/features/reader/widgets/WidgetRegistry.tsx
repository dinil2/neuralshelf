import React, { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { WidgetId } from "@/shared/types/blocks";

const GradientDescentWidget: React.FC = () => {
  const [lr, setLr] = useState(0.2);
  const [steps, setSteps] = useState<number[]>([0]);

  const currentW = steps[steps.length - 1];
  const loss = Number(((currentW - 3) ** 2 + 1).toFixed(3));
  const grad = Number((2 * (currentW - 3)).toFixed(3));

  const takeStep = () => {
    const nextW = Number((currentW - lr * 2 * (currentW - 3)).toFixed(3));
    setSteps((prev) => [...prev.slice(-14), Math.max(-4, Math.min(10, nextW))]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs font-mono text-[var(--muted)] flex items-center gap-3">
          Learning Rate (η): <strong className="text-[var(--accent)]">{lr.toFixed(2)}</strong>
          <input
            type="range"
            min="0.05"
            max="1.15"
            step="0.05"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
            className="accent-[var(--accent)]"
          />
        </label>
        <div className="flex gap-2">
          <button
            onClick={takeStep}
            className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[#0B0F14] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Step
          </button>
          <button
            onClick={() => setSteps([0])}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Weight w</div>
          <div className="font-mono font-bold text-base text-[var(--text)]">{currentW}</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Loss J(w)</div>
          <div className="font-mono font-bold text-base text-[var(--highlight)]">{loss}</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Gradient dJ/dw</div>
          <div className="font-mono font-bold text-base text-[var(--accent)]">{grad}</div>
        </div>
      </div>

      <div className="text-xs text-[var(--muted)]">
        {lr > 1.0
          ? "Warning: Learning rate > 1.0 causes overshooting and divergence!"
          : Math.abs(currentW - 3) < 0.08
            ? "Converged! You reached the minimum at w = 3.0."
            : "Click Step to follow the negative gradient downhill toward w = 3.0."}
      </div>
    </div>
  );
};

const AttentionHeatmapWidget: React.FC = () => {
  const tokens = ["The", "robot", "picked", "up", "the", "cup", "because", "it", "was", "light"];
  const weights: Record<number, number[]> = {
    7: [0.02, 0.14, 0.04, 0.02, 0.05, 0.56, 0.04, 0.05, 0.03, 0.05], // "it" attends strongly to "cup"
    1: [0.08, 0.45, 0.25, 0.04, 0.02, 0.06, 0.02, 0.04, 0.02, 0.02],
    9: [0.02, 0.11, 0.03, 0.01, 0.04, 0.48, 0.05, 0.16, 0.04, 0.06],
  };
  const [selected, setSelected] = useState(7);
  const row = weights[selected] ?? tokens.map((_, i) => (i === selected ? 0.52 : 0.053));

  return (
    <div className="space-y-3">
      <div className="text-xs text-[var(--muted)]">
        Click any token to inspect its self-attention weights (try clicking <strong className="text-[var(--accent)]">"it"</strong>):
      </div>
      <div className="flex flex-wrap gap-2">
        {tokens.map((tok, i) => {
          const w = row[i] ?? 0.05;
          const isSelected = i === selected;
          return (
            <button
              key={i}
              onClick={() => setSelected(i)}
              style={{
                backgroundColor: isSelected
                  ? "var(--accent)"
                  : `rgba(45, 212, 191, ${Math.min(0.85, w * 1.3)})`,
                color: isSelected || w > 0.35 ? "#0B0F14" : "var(--text)",
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium border border-[var(--border)] transition-all cursor-pointer"
            >
              {tok} <span className="opacity-75 text-[10px]">({Math.round(w * 100)}%)</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const TokenizerDemoWidget: React.FC = () => {
  const [text, setText] = useState("NeuralShelf turns dense AI textbooks into bite-sized micro-lessons!");
  const tokens = useMemo(() => {
    return text.match(/[A-Za-z]+|[^\sA-Za-z]+|\s+/g)?.filter((t) => t.trim().length > 0) ?? [];
  }, [text]);

  const colors = ["#2DD4BF", "#F5B642", "#60A5FA", "#A78BFA", "#4ADE80", "#FB7185"];

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3 text-sm font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
      />
      <div className="flex flex-wrap gap-1.5">
        {tokens.map((tok, i) => (
          <span
            key={i}
            style={{ borderColor: colors[i % colors.length], color: colors[i % colors.length] }}
            className="px-2 py-0.5 rounded-md border text-xs font-mono bg-[var(--bg)]"
          >
            {tok}
          </span>
        ))}
      </div>
      <div className="text-xs font-mono text-[var(--muted)]">
        Estimated tokens: <strong className="text-[var(--text)]">{tokens.length}</strong> · Characters:{" "}
        <strong className="text-[var(--text)]">{text.length}</strong> · Ratio:{" "}
        <strong className="text-[var(--accent)]">
          {tokens.length ? (text.length / tokens.length).toFixed(1) : 0} chars/token
        </strong>
      </div>
    </div>
  );
};

const BiasVarianceWidget: React.FC = () => {
  const [complexity, setComplexity] = useState(5);
  const trainErr = Math.max(2, Math.round(45 * Math.exp(-0.32 * complexity)));
  const valErr = Math.round(10 + 1.8 * (complexity - 5.5) ** 2);
  const regime =
    complexity <= 3 ? "Underfitting (High Bias)" : complexity >= 8 ? "Overfitting (High Variance)" : "Sweet Spot (Good Generalization)";

  return (
    <div className="space-y-4">
      <label className="text-xs text-[var(--muted)] flex items-center justify-between gap-4">
        <span>
          Model Complexity: <strong className="text-[var(--accent)] font-mono">Degree {complexity}</strong>
        </span>
        <input
          type="range"
          min={1}
          max={10}
          value={complexity}
          onChange={(e) => setComplexity(Number(e.target.value))}
          className="w-48 accent-[var(--accent)]"
        />
      </label>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Train Error</div>
          <div className="font-mono font-bold text-base text-[var(--accent)]">{trainErr}%</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Validation Error</div>
          <div className="font-mono font-bold text-base text-[var(--highlight)]">{valErr}%</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Diagnosis</div>
          <div className="font-semibold text-xs text-[var(--text)] mt-1">{regime}</div>
        </div>
      </div>
    </div>
  );
};

const SortingVisualizerWidget: React.FC = () => {
  const initial = [38, 14, 52, 21, 64, 9, 43];
  const [arr, setArr] = useState<number[]>(initial);
  const [passIdx, setPassIdx] = useState(0);

  const stepSort = () => {
    const next = [...arr];
    for (let j = 0; j < next.length - 1 - passIdx; j++) {
      if (next[j] > next[j + 1]) {
        [next[j], next[j + 1]] = [next[j + 1], next[j]];
      }
    }
    setArr(next);
    setPassIdx((p) => Math.min(next.length - 1, p + 1));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-2 h-28 pt-2">
        {arr.map((val, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              style={{ height: `${Math.max(16, (val / 70) * 90)}px` }}
              className={`w-full rounded-t-lg transition-all duration-300 ${
                i >= arr.length - passIdx ? "bg-[var(--success)]" : "bg-[var(--accent)]/80"
              }`}
            />
            <span className="text-[11px] font-mono text-[var(--muted)]">{val}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          onClick={stepSort}
          className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[#0B0F14] text-xs font-semibold cursor-pointer"
        >
          Run Pass {passIdx + 1}
        </button>
        <button
          onClick={() => {
            setArr(initial);
            setPassIdx(0);
          }}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

const BigOPlaygroundWidget: React.FC = () => {
  const [n, setN] = useState(100);
  const rows = [
    { label: "O(1)", ops: 1, tone: "text-[var(--success)]" },
    { label: "O(log n)", ops: Math.max(1, Math.round(Math.log2(n))), tone: "text-[var(--accent)]" },
    { label: "O(n)", ops: n, tone: "text-[var(--text)]" },
    { label: "O(n log n)", ops: Math.round(n * Math.log2(n)), tone: "text-[var(--highlight)]" },
    { label: "O(n²)", ops: n * n, tone: "text-[var(--danger)]" },
  ];

  return (
    <div className="space-y-3">
      <label className="text-xs text-[var(--muted)] flex items-center justify-between gap-4">
        <span>
          Input size <code className="text-[var(--accent)]">n = {n.toLocaleString()}</code>
        </span>
        <input
          type="range"
          min={10}
          max={2000}
          step={10}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="w-48 accent-[var(--accent)]"
        />
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {rows.map((r) => (
          <div key={r.label} className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[11px] font-mono text-[var(--muted)]">{r.label}</div>
            <div className={`font-mono font-bold text-sm mt-0.5 ${r.tone}`}>
              {r.ops.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MemoryPointerLabWidget: React.FC = () => {
  const [val, setVal] = useState(42);
  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[var(--muted)]">int x @ 0x7ff004</div>
          <div className="text-lg font-bold text-[var(--accent)] mt-1">{val}</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[var(--muted)]">int *ptr = &amp;x @ 0x7ff008</div>
          <div className="text-sm font-bold text-[var(--highlight)] mt-1">points → 0x7ff004 (*ptr == {val})</div>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setVal((v) => v + 1)}
          className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[#0B0F14] text-xs font-mono font-semibold cursor-pointer"
        >
          (*ptr)++
        </button>
        <button
          onClick={() => setVal(42)}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

const RagPipelineSimWidget: React.FC = () => {
  const [chunkSize, setChunkSize] = useState(512);
  const [topK, setTopK] = useState(5);
  const totalContextTokens = chunkSize * topK;
  const estLatencyMs = Math.round(180 + topK * 28 + totalContextTokens * 0.04);

  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3 text-xs text-[var(--muted)]">
        <label className="flex flex-col gap-1">
          <span>Chunk Size: <strong className="text-[var(--accent)] font-mono">{chunkSize} tokens</strong></span>
          <input type="range" min={128} max={1536} step={128} value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value))} className="accent-[var(--accent)]" />
        </label>
        <label className="flex flex-col gap-1">
          <span>Top-K Retrieved: <strong className="text-[var(--accent)] font-mono">{topK} chunks</strong></span>
          <input type="range" min={1} max={12} step={1} value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="accent-[var(--accent)]" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Prompt Context Added</div>
          <div className="font-mono font-bold text-base text-[var(--accent)]">{totalContextTokens.toLocaleString()} tok</div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)]">Est. Retrieval + Prefill</div>
          <div className="font-mono font-bold text-base text-[var(--highlight)]">~{estLatencyMs} ms</div>
        </div>
      </div>
    </div>
  );
};

const REGISTRY: Record<WidgetId, React.FC> = {
  "gradient-descent": GradientDescentWidget,
  "attention-heatmap": AttentionHeatmapWidget,
  "tokenizer-demo": TokenizerDemoWidget,
  "bias-variance": BiasVarianceWidget,
  "sorting-visualizer": SortingVisualizerWidget,
  "big-o-playground": BigOPlaygroundWidget,
  "memory-pointer-lab": MemoryPointerLabWidget,
  "rag-pipeline-sim": RagPipelineSimWidget,
};

export const WidgetRenderer: React.FC<{ widgetId: WidgetId }> = ({ widgetId }) => {
  const Component = REGISTRY[widgetId];
  if (!Component) return null;
  return (
    <div className="select-none" onMouseDown={(e) => {
      if ((e.target as HTMLElement).tagName === "INPUT") e.stopPropagation();
    }}>
      <Component />
    </div>
  );
};
