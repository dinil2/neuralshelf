import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { Network } from "lucide-react";
import { fetchConceptLinks, fetchConcepts } from "@/shared/api/libraryApi";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { EmptyState } from "@/shared/ui/Skeleton";

const CATEGORY_LABELS: Record<string, string> = {
  foundations: "Foundations",
  systems: "Systems",
  core_ml: "Core ML",
  deep_learning: "Deep Learning",
  ai_engineering: "AI Engineering",
};

export const ConceptMapPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useReaderStore((s) => s.theme);
  const isDark = theme === "dark";

  const { data: concepts = [] } = useQuery({ queryKey: ["concepts"], queryFn: fetchConcepts });
  const { data: links = [] } = useQuery({ queryKey: ["concept-links"], queryFn: fetchConceptLinks });

  const { nodes, edges } = useMemo(() => {
    const cols = 3;
    const mappedNodes: Node[] = concepts.map((c, idx) => ({
      id: c.id,
      position: {
        x: (idx % cols) * 320,
        y: Math.floor(idx / cols) * 185,
      },
      data: {
        label: (
          <div className="text-left">
            <div
              style={{ color: isDark ? "#2DD4BF" : "#0D9488" }}
              className="text-[10px] font-mono uppercase tracking-wider font-semibold"
            >
              {CATEGORY_LABELS[c.category] ?? c.category.replace(/_/g, " ")}
            </div>
            <div
              style={{ color: isDark ? "#E8EEF5" : "#0F172A" }}
              className="font-semibold text-xs mt-1 leading-snug"
            >
              {c.name}
            </div>
          </div>
        ),
        lessonId: c.primary_lesson_id,
      },
      style: {
        background: isDark ? "#121923" : "#FFFFFF",
        border: `1px solid ${isDark ? "#253447" : "#CBD5E1"}`,
        borderRadius: 14,
        padding: 12,
        width: 220,
        boxShadow: isDark
          ? "0 4px 16px rgba(0,0,0,0.35)"
          : "0 4px 14px rgba(15,23,42,0.08)",
      },
    }));

    const mappedEdges: Edge[] = links.map((l) => ({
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
        fill: isDark ? "#E8EEF5" : "#0F172A",
        fontSize: 10,
        fontWeight: 600,
      },
      labelBgStyle: {
        fill: isDark ? "#182230" : "#F1F5F9",
        stroke: isDark ? "#253447" : "#CBD5E1",
        strokeWidth: 1,
      },
      labelBgPadding: [6, 3] as [number, number],
      labelBgBorderRadius: 6,
    }));

    return { nodes: mappedNodes, edges: mappedEdges };
  }, [concepts, links, isDark]);

  if (concepts.length === 0) {
    return (
      <EmptyState
        icon={<Network className="w-6 h-6" />}
        title="Concept Map will grow as books are processed"
        description="Concepts and cross-book prerequisite links appear here automatically."
      />
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Concept Map</h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Click any concept node to jump straight to its canonical lesson.
        </p>
      </header>

      <div
        className="h-[68vh] w-full rounded-2xl border border-[var(--border)] overflow-hidden"
        style={{ backgroundColor: isDark ? "#0B0F14" : "#F8FAFC" }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          onNodeClick={(_, node) => {
            const lid = (node.data as { lessonId?: string | null }).lessonId;
            if (lid) navigate(`/lesson/${lid}`);
          }}
        >
          <Background color={isDark ? "#1E2937" : "#CBD5E1"} gap={22} />
          <Controls
            className="!bg-[var(--surface)] !border-[var(--border)] !rounded-xl !overflow-hidden !shadow-md [&>button]:!bg-[var(--surface)] [&>button]:!border-b-[var(--border)] [&>button]:!text-[var(--text)] [&>button:hover]:!bg-[var(--surface-elevated)] [&_svg]:!fill-current"
          />
        </ReactFlow>
      </div>
    </div>
  );
};
