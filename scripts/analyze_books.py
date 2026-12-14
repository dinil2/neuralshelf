"""
Analyze all PDF books in a directory using PyMuPDF (fitz).
Extracts title, author, page count, PDF outline/TOC, chapter boundaries,
and front-matter excerpts so we can build BOOK_ANALYSIS.md and seed chapters accurately.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

import fitz  # PyMuPDF


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def resolve_broken_chapter_pages(doc: fitz.Document, chapters: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Some PDFs (e.g., certain O'Reilly exports) have valid TOC titles but broken page numbers
    (all -1 or 1). When detected, scan page headers for 'CHAPTER N' to recover real page numbers.
    """
    unique_pages = {ch["start_page"] for ch in chapters}
    if len(chapters) <= 2 or len(unique_pages) > 2:
        return chapters

    found_pages: dict[int, int] = {}
    for page_idx in range(len(doc)):
        lines = [l.strip() for l in doc[page_idx].get_text("text").splitlines() if l.strip()]
        top = " ".join(lines[:4])
        m = re.search(r"\bCHAPTER\s+(\d+)\b", top)
        if m:
            ch_num = int(m.group(1))
            if ch_num not in found_pages:
                found_pages[ch_num] = page_idx + 1

    if not found_pages:
        return chapters

    filtered: list[dict[str, Any]] = []
    for ch in chapters:
        m = re.match(r"^Chapter\s+(\d+)\b", ch["title"], re.I)
        if m:
            num = int(m.group(1))
            if num in found_pages:
                ch["start_page"] = found_pages[num]
                filtered.append(ch)
    if not filtered:
        return chapters

    for i in range(len(filtered) - 1):
        filtered[i]["end_page"] = max(filtered[i]["start_page"], filtered[i + 1]["start_page"] - 1)
    filtered[-1]["end_page"] = len(doc)
    for ch in filtered:
        ch["page_span"] = ch["end_page"] - ch["start_page"] + 1
    return filtered


def compute_chapter_boundaries(
    doc: fitz.Document, toc: list[list[Any]], page_count: int
) -> list[dict[str, Any]]:
    """
    Convert PyMuPDF TOC entries [level, title, page] into structured chapters
    with start_page, end_page, and subheadings.
    """
    if not toc:
        return []

    chapter_pat = re.compile(r"^(chapter\s+\d+|^\d+\.\s+\S|^\d+\s+[A-Z])", re.I)
    level_chapter_counts: dict[int, int] = {}
    for lvl, title, _ in toc:
        if chapter_pat.match(clean_text(title)):
            level_chapter_counts[lvl] = level_chapter_counts.get(lvl, 0) + 1

    if level_chapter_counts:
        chapter_level = max(level_chapter_counts.items(), key=lambda kv: kv[1])[0]
    else:
        chapter_level = min(entry[0] for entry in toc)

    chapters: list[dict[str, Any]] = []
    current_part: str | None = None

    for entry in toc:
        level, title, page = entry[0], clean_text(entry[1]), int(entry[2])
        if level < chapter_level:
            current_part = title
            continue
        if level == chapter_level:
            if chapter_pat.match(title):
                chapters.append(
                    {
                        "part": current_part,
                        "title": title,
                        "start_page": max(1, page),
                        "end_page": page_count,
                        "subheadings": [],
                    }
                )
        elif level == chapter_level + 1 and chapters:
            chapters[-1]["subheadings"].append({"title": title, "page": max(1, page)})

    # Fix broken single-page TOC entries (e.g. C++ for Dummies Ch 22 p.1 or O'Reilly p.-1)
    chapters = resolve_broken_chapter_pages(doc, chapters)

    # Fix individual outlier pages (like page=1 in the middle of a book)
    for i in range(1, len(chapters)):
        if chapters[i]["start_page"] <= chapters[i - 1]["start_page"]:
            # Estimate between prev and next if possible
            if i + 1 < len(chapters) and chapters[i + 1]["start_page"] > chapters[i - 1]["start_page"]:
                chapters[i]["start_page"] = (chapters[i - 1]["start_page"] + chapters[i + 1]["start_page"]) // 2
            else:
                chapters[i]["start_page"] = chapters[i - 1]["start_page"] + 1

    for i in range(len(chapters) - 1):
        chapters[i]["end_page"] = max(chapters[i]["start_page"], chapters[i + 1]["start_page"] - 1)
    if chapters:
        chapters[-1]["end_page"] = page_count

    for ch in chapters:
        ch["page_span"] = ch["end_page"] - ch["start_page"] + 1

    return chapters


def detect_chapters_heuristic(doc: fitz.Document) -> list[dict[str, Any]]:
    """Fallback chapter detection when PDF has no embedded outline (supports UNIT I-V and Chapter N)."""
    chapters: list[dict[str, Any]] = []
    unit_pat = re.compile(r"^UNIT\s*[-–—:\u2010-\u2015]?\s*([IVX0-9]+)\b", re.I)
    chapter_pat = re.compile(r"^(?:chapter\s+\d+|ch\.\s*\d+)\b", re.I)

    for page_num in range(len(doc)):
        lines = [l.strip() for l in doc[page_num].get_text("text").splitlines() if l.strip()]
        for idx, line in enumerate(lines):
            if unit_pat.match(line) or (idx < 10 and chapter_pat.match(line)):
                subtitle = ""
                if idx + 1 < len(lines) and len(lines[idx + 1]) < 80:
                    nxt = lines[idx + 1]
                    if not nxt.lower().startswith("page ") and not nxt.lower().startswith("c programming"):
                        subtitle = f": {clean_text(nxt)}"
                title = clean_text(line) + subtitle
                if not chapters or chapters[-1]["start_page"] != page_num + 1:
                    chapters.append(
                        {
                            "part": None,
                            "title": title,
                            "start_page": page_num + 1,
                            "end_page": len(doc),
                            "subheadings": [],
                        }
                    )
                break

    for i in range(len(chapters) - 1):
        chapters[i]["end_page"] = max(chapters[i]["start_page"], chapters[i + 1]["start_page"] - 1)
    for ch in chapters:
        ch["page_span"] = ch["end_page"] - ch["start_page"] + 1
    return chapters


def analyze_pdf(pdf_path: Path) -> dict[str, Any]:
    doc = fitz.open(pdf_path)
    meta = doc.metadata or {}
    toc = doc.get_toc(simple=True)
    page_count = len(doc)

    if toc:
        chapters = compute_chapter_boundaries(doc, toc, page_count)
        toc_source = "pdf_outline"
    else:
        chapters = detect_chapters_heuristic(doc)
        toc_source = "heuristic"

    doc.close()

    return {
        "filename": pdf_path.name,
        "path": str(pdf_path),
        "size_mb": round(pdf_path.stat().st_size / (1024 * 1024), 2),
        "page_count": page_count,
        "metadata": {
            "title": clean_text(meta.get("title", "")),
            "author": clean_text(meta.get("author", "")),
        },
        "toc_source": toc_source,
        "toc_entry_count": len(toc),
        "chapter_count": len(chapters),
        "chapters": chapters,
    }


def main() -> None:
    books_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
    out_path = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent / "book_metadata.json"

    pdf_files = sorted(books_dir.glob("*.pdf"))
    if not pdf_files:
        print(f"No PDF files found in {books_dir}", file=sys.stderr)
        sys.exit(1)

    results = []
    for pdf_file in pdf_files:
        info = analyze_pdf(pdf_file)
        results.append(info)
        print(
            f"{info['filename']} | {info['page_count']} pp | "
            f"{info['chapter_count']} chapters ({info['toc_source']})"
        )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved clean metadata for {len(results)} books to {out_path}")


if __name__ == "__main__":
    main()
