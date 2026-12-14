import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Layers,
  Network,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  fetchAllLessons,
  fetchConceptLinks,
  fetchConcepts,
} from "@/shared/api/libraryApi";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { CONCEPT_ATLAS_MAPS, type AtlasNodeItem } from "./conceptAtlasData";

const CATEGORY_LABELS: Record<string, string> = {
  foundations: "Foundations",
  systems: "Systems",
  core_ml: "Core ML",
  deep_learning: "Deep Learning",
  ai_engineering: "AI Engineering",
};

const BIG_O_BENCHMARKS = [
  { id: "bo-o1", label: "O(1)", opsAt1M: "1 step", color: "#4ADE80" },
  { id: "bo-ologn", label: "O(log n)", opsAt1M: "~20 steps", color: "#38BDF8" },
  { id: "bo-on", label: "O(n)", opsAt1M: "1M steps", color: "#A78BFA" },
  { id: "bo-onlogn", label: "O(n log n)", opsAt1M: "~20M steps", color: "#F5B642" },
  { id: "bo-on2", label: "O(n²)", opsAt1M: "1 Trillion ⚠️", color: "#FB923C" },
  { id: "bo-o2n", label: "O(2ⁿ)", opsAt1M: "Explodes 💥", color: "#F87171" },
];

interface InspectorData {
  id: string;
  title: string;
  badge: string;
  accent: string;
  intuition: string;
  aiConnection: string;
  codeExample?: string;
  lessonId?: string | null;
  lessonTitle?: string | null;
}

export const ConceptMapPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useReaderStore((s) => s.theme);
  const isDark = theme === "dark";

  const [activeMapId, setActiveMapId] = useState<string>("big-o");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("bo-intro");

  const { data: concepts = [] } = useQuery({
    queryKey: ["concepts"],
    queryFn: fetchConcepts,
  });
  const { data: links = [] } = useQuery({
    queryKey: ["concept-links"],
    queryFn: fetchConceptLinks,
  });
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons-all"],
    queryFn: fetchAllLessons,
  });

  const activeAtlasMap = useMemo(
    () => CONCEPT_ATLAS_MAPS.find((m) => m.id === activeMapId) ?? null,
    [activeMapId]
  );

  // Reset selected node to the first node whenever the user switches concept maps
  useEffect(() => {
    if (activeMapId === "library-db") {
      if (concepts[0]) setSelectedNodeId(concepts[0].id);
    } else if (activeAtlasMap?.nodes[0]) {
      setSelectedNodeId(activeAtlasMap.nodes[0].id);
    }
  }, [activeMapId, activeAtlasMap, concepts]);

  const matchLessonForNode = (item: AtlasNodeItem) => {
    if (!item.lessonKeyword || lessons.length === 0) return null;
    const kw = item.lessonKeyword.toLowerCase();
    return (
      lessons.find(
        (l) =>
          l.title.toLowerCase().includes(kw) ||
          l.tldr.toLowerCase().includes(kw)
      ) ?? null
    );
  };

  const { nodes, edges, inspectorMap } = useMemo(() => {
    const infoMap = new Map<string, InspectorData>();

    if (activeMapId === "library-db") {
      const cols = 3;
      const dbNodes: Node[] = concepts.map((c, idx) => {
        const isSelected = c.id === selectedNodeId;
        const matchedLesson = c.primary_lesson_id
          ? lessons.find((l) => l.id === c.primary_lesson_id)
          : null;

        infoMap.set(c.id, {
          id: c.id,
          title: c.name,
          badge: (CATEGORY_LABELS[c.category] ?? c.category).toUpperCase(),
          accent: "#2DD4BF",
          intuition: c.short_definition,
          aiConnection:
            c.detailed_explanation ||
            "Part of your cross-book AI & Software Engineering study path.",
          lessonId: c.primary_lesson_id,
          lessonTitle: matchedLesson?.title ?? "Open Canonical Lesson",
        });

        return {
          id: c.id,
          position: {
            x: (idx % cols) * 290,
            y: Math.floor(idx / cols) * 165,
          },
          data: {
            label: (
              <div className="text-left">
                <div
                  style={{ color: isDark ? "#2DD4BF" : "#0D9488" }}
                  className="text-[10px] font-mono uppercase tracking-wider font-bold"
                >
                  {CATEGORY_LABELS[c.category] ?? c.category.replace(/_/g, " ")}
                </div>
                <div
                  style={{ color: isDark ? "#EBF1F8" : "#0F172A" }}
                  className="font-semibold text-xs mt-1 leading-snug"
                >
                  {c.name}
                </div>
              </div>
            ),
          },
          style: {
            background: isDark ? "#121A26" : "#FFFFFF",
            border: isSelected
              ? "2px solid #2DD4BF"
              : `1px solid ${isDark ? "#233246" : "#CBD5E1"}`,
            borderRadius: 16,
            padding: 12,
            width: 225,
            cursor: "pointer",
            boxShadow: isSelected
              ? "0 0 22px rgba(45, 212, 191, 0.35)"
              : isDark
                ? "0 6px 18px rgba(0,0,0,0.35)"
                : "0 4px 14px rgba(15,23,42,0.08)",
          },
        };
      });

      const dbEdges: Edge[] = links.map((l) => ({
        id: l.id,
        source: l.source_concept_id,
        target: l.target_concept_id,
        label: l.relationship,
        animated: l.relationship === "prerequisite",
        style: {
          stroke:
            l.relationship === "prerequisite"
              ? isDark
                ? "#2DD4BF"
                : "#0D9488"
              : isDark
                ? "#F5B642"
                : "#B45309",
          strokeWidth: 1.75,
        },
        labelStyle: {
          fill: isDark ? "#EBF1F8" : "#0F172A",
          fontSize: 10,
          fontWeight: 600,
        },
        labelBgStyle: {
          fill: isDark ? "#16202E" : "#F1F5F9",
          stroke: isDark ? "#253447" : "#CBD5E1",
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
      }));

      return { nodes: dbNodes, edges: dbEdges, inspectorMap: infoMap };
    }

    const atlas = activeAtlasMap ?? CONCEPT_ATLAS_MAPS[0];
    const atlasNodes: Node[] = atlas.nodes.map((n) => {
      const isSelected = n.id === selectedNodeId;
      const matched = matchLessonForNode(n);

      infoMap.set(n.id, {
        id: n.id,
        title: n.title,
        badge: n.badge,
        accent: n.accent,
        intuition: n.intuition,
        aiConnection: n.aiConnection,
        codeExample: n.codeExample,
        lessonId: matched?.id ?? null,
        lessonTitle: matched?.title ?? null,
      });

      return {
        id: n.id,
        position: {
          x: n.col * 285,
          y: n.row * 158,
        },
        data: {
          label: (
            <div className="text-left space-y-1">
              <div
                style={{ color: n.accent }}
                className="text-[10px] font-mono uppercase tracking-wider font-bold"
              >
                {n.badge}
              </div>
              <div
                style={{ color: isDark ? "#EBF1F8" : "#0F172A" }}
                className="font-display font-bold text-xs leading-snug"
              >
                {n.title}
              </div>
            </div>
          ),
        },
        style: {
          background: isDark ? "#111926" : "#FFFFFF",
          border: isSelected
            ? `2px solid ${n.accent}`
            : `1px solid ${isDark ? "#233246" : "#CBD5E1"}`,
          borderRadius: 16,
          padding: 12,
          width: 235,
          cursor: "pointer",
          boxShadow: isSelected
            ? `0 0 24px ${n.accent}55`
            : isDark
              ? "0 6px 18px rgba(0,0,0,0.38)"
              : "0 4px 14px rgba(15,23,42,0.08)",
        },
      };
    });

    const atlasEdges: Edge[] = atlas.edges.map((e, idx) => ({
      id: `${atlas.id}-e-${idx}`,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: e.kind !== "tradeoff",
      style: {
        stroke:
          e.kind === "tradeoff"
            ? "#FB923C"
            : e.kind === "unlocks"
              ? "#38BDF8"
              : isDark
                ? "#2DD4BF"
                : "#0D9488",
        strokeWidth: 1.85,
      },
      labelStyle: {
        fill: isDark ? "#EBF1F8" : "#0F172A",
        fontSize: 10,
        fontWeight: 600,
      },
      labelBgStyle: {
        fill: isDark ? "#16202E" : "#F1F5F9",
        stroke: isDark ? "#253447" : "#CBD5E1",
        strokeWidth: 1,
      },
      labelBgPadding: [6, 3] as [number, number],
      labelBgBorderRadius: 6,
    }));

    return { nodes: atlasNodes, edges: atlasEdges, inspectorMap: infoMap };
  }, [activeMapId, activeAtlasMap, concepts, links, lessons, isDark, selectedNodeId]);

  const selectedInfo =
    inspectorMap.get(selectedNodeId) ??
    Array.from(inspectorMap.values())[0] ??
    null;

  const connectedNeighbors = useMemo(() => {
    if (!selectedInfo) return [];
    const out: Array<{ id: string; title: string; direction: "prereq" | "next" }> = [];
    for (const e of edges) {
      if (e.target === selectedInfo.id) {
        const src = inspectorMap.get(e.source);
        if (src) out.push({ id: src.id, title: src.title, direction: "prereq" });
      } else if (e.source === selectedInfo.id) {
        const tgt = inspectorMap.get(e.target);
        if (tgt) out.push({ id: tgt.id, title: tgt.title, direction: "next" });
      }
    }
    return out;
  }, [edges, inspectorMap, selectedInfo]);

  return (
    <div className="space-y-5">
      {/* Header + Multi-Map Selector Tabs */}
      <header className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--accent)]">
              <Network className="w-3.5 h-3.5" /> Interactive Visual Atlas · 6 Concept Maps
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight mt-0.5">
              {activeMapId === "library-db"
                ? "My Book Library Concept Graph"
                : activeAtlasMap?.title}
            </h1>
          </div>
          <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] self-start">
            {nodes.length} Nodes · {edges.length} Links
          </span>
        </div>

        <p className="text-sm text-[var(--muted)] max-w-3xl">
          {activeMapId === "library-db"
            ? "Cross-book concepts and prerequisites extracted from your library. Click any node to inspect or jump to its lesson."
            : activeAtlasMap?.subtitle}
        </p>

        {/* Map Switcher Deck */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {CONCEPT_ATLAS_MAPS.map((m) => {
            const active = activeMapId === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setActiveMapId(m.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-md"
                    : "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--accent)]/50"
                }`}
              >
                <span
                  style={{ backgroundColor: active ? "currentColor" : m.accentHex }}
                  className="w-2 h-2 rounded-full"
                />
                <span>{m.shortTitle}</span>
              </button>
            );
          })}

          <button
            onClick={() => setActiveMapId("library-db")}
            className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold border transition-all cursor-pointer flex items-center gap-2 ${
              activeMapId === "library-db"
                ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-md"
                : "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--accent)]/50"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>My Book Library ({concepts.length})</span>
          </button>
        </div>
      </header>

      {/* Big-O Instant Scaling Cheat Bar (Visible on Big-O Map) */}
      {activeMapId === "big-o" && (
        <div className="ns-card p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono text-[var(--muted)] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[var(--highlight)]" />
            <span>At <strong className="text-[var(--text)]">n = 1,000,000</strong> items:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {BIG_O_BENCHMARKS.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedNodeId(b.id)}
                style={{
                  borderColor: selectedNodeId === b.id ? b.color : undefined,
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/60 text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span style={{ color: b.color }} className="font-bold">
                  {b.label}
                </span>
                <span className="text-[11px] text-[var(--muted)]">{b.opsAt1M}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Split Graph Canvas + ADHD-Friendly Node Inspector */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div
          className="lg:col-span-8 h-[56vh] sm:h-[65vh] w-full rounded-2xl border border-[var(--border)] overflow-hidden shadow-inner"
          style={{ backgroundColor: isDark ? "#080C12" : "#F8FAFC" }}
        >
          <ReactFlow
            key={activeMapId}
            nodes={nodes}
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.18 }}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          >
            <Background color={isDark ? "#1E2937" : "#CBD5E1"} gap={22} />
            <Controls
              className="!bg-[var(--surface)] !border-[var(--border)] !rounded-xl !overflow-hidden !shadow-md [&>button]:!bg-[var(--surface)] [&>button]:!border-b-[var(--border)] [&>button]:!text-[var(--text)] [&>button:hover]:!bg-[var(--surface-elevated)] [&_svg]:!fill-current"
            />
          </ReactFlow>
        </div>

        {/* Right Side Node Inspector Card */}
        <aside className="lg:col-span-4 ns-card p-5 space-y-4">
          {selectedInfo ? (
            <>
              <div className="space-y-1.5">
                <span
                  style={{
                    color: selectedInfo.accent,
                    borderColor: `${selectedInfo.accent}55`,
                    backgroundColor: `${selectedInfo.accent}15`,
                  }}
                  className="inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider"
                >
                  {selectedInfo.badge}
                </span>
                <h2 className="font-display font-bold text-lg leading-snug text-[var(--text)]">
                  {selectedInfo.title}
                </h2>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Plain-English Intuition
                </div>
                <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                  {selectedInfo.intuition}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--highlight)] flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" /> Why AI & Software Architects Care
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  {selectedInfo.aiConnection}
                </p>
              </div>

              {selectedInfo.codeExample && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5 text-[var(--accent)]" /> Code / Formula Pattern
                  </div>
                  <pre className="p-3 rounded-xl bg-[#06090E] border border-[var(--border)] text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                    <code>{selectedInfo.codeExample}</code>
                  </pre>
                </div>
              )}

              {connectedNeighbors.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> Connected Concepts
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {connectedNeighbors.map((nb) => (
                      <button
                        key={`${nb.direction}-${nb.id}`}
                        onClick={() => setSelectedNodeId(nb.id)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)] text-[11px] text-[var(--text)] cursor-pointer transition-colors"
                      >
                        <span className="text-[var(--muted)] font-mono mr-1">
                          {nb.direction === "prereq" ? "←" : "→"}
                        </span>
                        {nb.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedInfo.lessonId && (
                <button
                  onClick={() => navigate(`/lesson/${selectedInfo.lessonId}`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-display font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:opacity-95 cursor-pointer"
                >
                  <span>Study Lesson: {selectedInfo.lessonTitle ?? "Open Lesson"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <p className="text-xs text-[var(--muted)]">
              Click any node on the map to inspect its intuition, code example, and architecture connection.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};
