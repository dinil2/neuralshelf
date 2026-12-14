import type { Lesson, NoteHighlight } from "@/shared/types/database";

export function lessonToMarkdown(lesson: Lesson, notes: NoteHighlight[] = []): string {
  const lines: string[] = [
    `# ${lesson.title}`,
    "",
    `> **TL;DR:** ${lesson.tldr}`,
    `> **Why it matters:** ${lesson.why_it_matters}`,
    `> *Estimated reading time: ${lesson.estimated_minutes} min · Pages ${lesson.start_page}–${lesson.end_page}*`,
    "",
  ];

  for (const block of lesson.blocks) {
    switch (block.type) {
      case "tldr":
        lines.push("## TL;DR", ...block.summary.map((s) => `- ${s}`), "");
        break;
      case "intuition":
        lines.push(`## ${block.title}`, `**Analogy:** ${block.analogy}`, "", block.explanation, "");
        break;
      case "concept_cards":
        lines.push("## Key Concepts");
        for (const c of block.cards) {
          lines.push(`- **${c.term}:** ${c.definition}`);
        }
        lines.push("");
        break;
      case "prose":
        if (block.heading) lines.push(`## ${block.heading}`);
        if (block.paragraphs) lines.push(...block.paragraphs, "");
        if (block.bullets) lines.push(...block.bullets.map((b) => `- ${b}`), "");
        break;
      case "steps":
        lines.push(`## ${block.title}`);
        block.steps.forEach((s, i) => {
          lines.push(`${i + 1}. **${s.title}** — ${s.detail}`);
        });
        lines.push("");
        break;
      case "table":
        if (block.title) lines.push(`## ${block.title}`);
        lines.push(`| ${block.headers.join(" | ")} |`);
        lines.push(`| ${block.headers.map(() => "---").join(" | ")} |`);
        for (const row of block.rows) lines.push(`| ${row.join(" | ")} |`);
        lines.push("");
        break;
      case "callout":
        lines.push(`> **${block.title} (${block.variant}):** ${block.body}`, "");
        break;
      case "mermaid":
        lines.push(`### ${block.title}`, "```mermaid", block.diagram, "```", "");
        break;
      case "formula":
        lines.push(`$$${block.latex}$$`, `*Plain English:* ${block.plainEnglish}`, "");
        break;
      case "code":
        lines.push(`### ${block.title}`, "```" + block.language, block.code, "```", "");
        break;
      case "cheat_sheet":
        lines.push(`## ${block.title}`);
        for (const item of block.items) lines.push(`- **${item.label}:** ${item.value}`);
        lines.push("");
        break;
      case "source_ref":
        lines.push(`---`, `*Source: ${block.bookTitle} — ${block.chapterTitle} (pp. ${block.startPage}–${block.endPage})*`);
        break;
      default:
        break;
    }
  }

  if (notes.length > 0) {
    lines.push("", "## My Notes & Highlights");
    for (const n of notes) {
      lines.push(`- **[${n.kind}]** ${n.content || n.highlight_text || ""}`);
    }
  }

  return lines.join("\n");
}

export function downloadMarkdown(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".md") ? filename : `${filename}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
