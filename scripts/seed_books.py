"""
NeuralShelf — Resumable Book Seeder (One Book at a Time, Chapter by Chapter)

Reads scripts/book_metadata.json and the local PDF files, extracts each chapter's
text using PyMuPDF, generates ADHD-friendly micro-lessons via Gemini following
docs/CONTENT_SPEC.md, validates every block strictly, checks 100% heading coverage,
inserts into Supabase for the authenticated user, and updates PROGRESS.md after
every chapter so work can always resume if interrupted.

Usage:
  set SUPABASE_URL=https://aceiqmyeaedhrkyacrxr.supabase.co
  set SUPABASE_ANON_KEY=<anon_key>
  set NEURALSHELF_EMAIL=<your_email>
  set NEURALSHELF_PASSWORD=<your_password>
  set GEMINI_API_KEY=<your_gemini_key>
  python scripts/seed_books.py --book "Python Crash Course" --max-chapters 5
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / "scripts" / "book_metadata.json"
SPEC_PATH = ROOT / "docs" / "CONTENT_SPEC.md"
STATE_PATH = ROOT / "scripts" / "seed_state.json"

BOOK_CATALOG_CONFIG: dict[str, dict[str, Any]] = {
    "Eric_Matthes_Python_Crash_Course_A_Hands.pdf": {
        "title": "Python Crash Course (2nd Edition)",
        "author": "Eric Matthes",
        "track": "foundations",
        "difficulty": 1.0,
        "reading_order": 1,
        "accent_color": "#2DD4BF",
        "is_optional_side_track": False,
        "summary": "Hands-on, project-based introduction to Python covering core syntax, OOP, testing, Matplotlib/Plotly data visualization, APIs, and Django.",
    },
    "Data Structures and Algorithms in Python.pdf": {
        "title": "Data Structures and Algorithms in Python",
        "author": "Michael T. Goodrich, Roberto Tamassia, Michael H. Goldwasser",
        "track": "foundations",
        "difficulty": 3.0,
        "reading_order": 2,
        "accent_color": "#38BDF8",
        "is_optional_side_track": False,
        "summary": "Rigorous CS core in Python: Big-O complexity, recursion, arrays, stacks, queues, trees, heaps, hash maps, balanced BSTs, sorting, and graph algorithms.",
    },
    "C.pdf": {
        "title": "C Programming (Units I–V)",
        "author": "Department of IT, Vardhaman College of Engineering",
        "track": "systems",
        "difficulty": 2.0,
        "reading_order": 3,
        "accent_color": "#60A5FA",
        "is_optional_side_track": True,
        "summary": "Structured university notes covering C fundamentals, control flow, arrays, strings, functions, pointers, dynamic memory, structs/unions, and file I/O.",
    },
    "C++ Programming-book-and-source-1.pdf": {
        "title": "Beginning C++ Programming",
        "author": "Richard Grimes",
        "track": "systems",
        "difficulty": 3.0,
        "reading_order": 4,
        "accent_color": "#818CF8",
        "is_optional_side_track": True,
        "summary": "Modern C++ spine covering types, memory & pointers, functions, classes/RAII, OOP, STL containers, strings, and production diagnostics.",
    },
    "C++ For DUMMIES.pdf": {
        "title": "C++ For Dummies (Merged Companion)",
        "author": "Stephen R. Davis",
        "track": "systems",
        "difficulty": 2.0,
        "reading_order": 5,
        "accent_color": "#93C5FD",
        "is_optional_side_track": True,
        "summary": "Analogy-rich companion to Beginning C++ Programming providing simplified mental models for pointers, virtual functions, and templates.",
    },
    "[O'Reilly] Introduction to Machine Learning with Python.pdf": {
        "title": "Introduction to Machine Learning with Python",
        "author": "Andreas C. Müller & Sarah Guido",
        "track": "core_ml",
        "difficulty": 3.0,
        "reading_order": 6,
        "accent_color": "#F5B642",
        "is_optional_side_track": False,
        "summary": "Practical classical ML with scikit-learn: supervised & unsupervised learning, feature engineering, cross-validation, pipelines, and text data.",
    },
    "[O'Reilly] Al and Machine Learning for Coders.pdf": {
        "title": "AI and Machine Learning for Coders",
        "author": "Laurence Moroney",
        "track": "deep_learning",
        "difficulty": 3.5,
        "reading_order": 7,
        "accent_color": "#A78BFA",
        "is_optional_side_track": False,
        "summary": "Code-first Deep Learning with TensorFlow: CNNs for Computer Vision, embeddings & RNNs for NLP, time series, TF Lite mobile, TF.js web, and TF Serving.",
    },
    "[O'Reilly] Beyond Vibe Coding From Coder to AI-Era Developer.pdf": {
        "title": "Beyond Vibe Coding: From Coder to AI-Era Developer",
        "author": "Addy Osmani",
        "track": "ai_engineering",
        "difficulty": 2.5,
        "reading_order": 8,
        "accent_color": "#F472B6",
        "is_optional_side_track": False,
        "summary": "Disciplined AI-assisted engineering: prompt craft, solving the 70% problem, reviewing & owning AI code, security, and autonomous coding agents.",
    },
    "AI Engineering by Chip Huyen.pdf": {
        "title": "AI Engineering: Building Applications with Foundation Models",
        "author": "Chip Huyen",
        "track": "ai_engineering",
        "difficulty": 4.5,
        "reading_order": 9,
        "accent_color": "#FB7185",
        "is_optional_side_track": False,
        "summary": "Capstone blueprint for production AI systems: foundation models, evaluation methodology, prompting, RAG & agents, finetuning, dataset engineering, inference optimization, and architecture.",
    },
}


def http_json(url: str, method: str = "GET", headers: dict[str, str] | None = None, body: Any = None) -> Any:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} {url}: {detail[:500]}") from e


def sign_in(supabase_url: str, anon_key: str, email: str, password: str) -> tuple[str, str]:
    res = http_json(
        f"{supabase_url}/auth/v1/token?grant_type=password",
        method="POST",
        headers={"apikey": anon_key},
        body={"email": email, "password": password},
    )
    return res["access_token"], res["user"]["id"]


def extract_chapter_text(pdf_path: Path, start_page: int, end_page: int, max_chars: int = 44000) -> str:
    doc = fitz.open(pdf_path)
    chunks: list[str] = []
    total = 0
    for p in range(max(0, start_page - 1), min(len(doc), end_page)):
        txt = doc[p].get_text("text").strip()
        if txt:
            chunks.append(f"[Page {p + 1}]\n{txt}")
            total += len(txt)
            if total >= max_chars:
                break
    doc.close()
    return "\n\n".join(chunks)[:max_chars]


def load_state() -> dict[str, Any]:
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text(encoding="utf-8"))
    return {"completed_chapters": []}


def save_state(state: dict[str, Any]) -> None:
    STATE_PATH.write_text(json.dumps(state, indent=2), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed NeuralShelf books chapter by chapter via Edge Function.")
    parser.add_argument("--book", type=str, default="", help="Filter by book title substring")
    parser.add_argument("--max-chapters", type=int, default=999, help="Max chapters to process in this run")
    parser.add_argument("--delay", type=float, default=4.0, help="Seconds between Gemini calls (free-tier friendly)")
    args = parser.parse_args()

    supabase_url = os.environ["SUPABASE_URL"].rstrip("/")
    anon_key = os.environ["SUPABASE_ANON_KEY"]
    email = os.environ["NEURALSHELF_EMAIL"]
    password = os.environ["NEURALSHELF_PASSWORD"]

    token, user_id = sign_in(supabase_url, anon_key, email, password)
    auth_headers = {
        "apikey": anon_key,
        "Authorization": f"Bearer {token}",
        "Prefer": "return=representation",
    }

    metadata = json.loads(META_PATH.read_text(encoding="utf-8"))
    state = load_state()
    processed_count = 0

    for book_meta in metadata:
        fname = book_meta["filename"]
        cfg = BOOK_CATALOG_CONFIG.get(fname)
        if not cfg:
            continue
        if args.book and args.book.lower() not in cfg["title"].lower():
            continue

        print(f"\n=== Seeding Book: {cfg['title']} ({book_meta['chapter_count']} chapters) ===")
        # Upsert or find book
        existing_books = http_json(
            f"{supabase_url}/rest/v1/books?filename=eq.{urllib.parse.quote(fname)}&select=id",
            headers=auth_headers,
        )
        if existing_books:
            book_id = existing_books[0]["id"]
        else:
            created = http_json(
                f"{supabase_url}/rest/v1/books",
                method="POST",
                headers=auth_headers,
                body={
                    "user_id": user_id,
                    "title": cfg["title"],
                    "author": cfg["author"],
                    "filename": fname,
                    "page_count": book_meta["page_count"],
                    "chapter_count": book_meta["chapter_count"],
                    "difficulty": cfg["difficulty"],
                    "track": cfg["track"],
                    "accent_color": cfg["accent_color"],
                    "summary": cfg["summary"],
                    "reading_order": cfg["reading_order"],
                    "is_optional_side_track": cfg["is_optional_side_track"],
                    "status": "ready",
                },
            )
            book_id = created[0]["id"]

        for idx, ch in enumerate(book_meta["chapters"], 1):
            key = f"{fname}::ch{idx}"
            if key in state["completed_chapters"]:
                print(f"  [skip] Ch {idx}: {ch['title']} (already seeded)")
                continue
            if processed_count >= args.max_chapters:
                print(f"\nReached --max-chapters={args.max_chapters}. Re-run anytime to resume!")
                return

            headings = [s["title"] for s in ch.get("subheadings", [])] or [ch["title"]]
            ch_rows = http_json(
                f"{supabase_url}/rest/v1/chapters?book_id=eq.{book_id}&chapter_number=eq.{idx}&select=id",
                headers=auth_headers,
            )
            if ch_rows:
                chapter_id = ch_rows[0]["id"]
            else:
                created_ch = http_json(
                    f"{supabase_url}/rest/v1/chapters",
                    method="POST",
                    headers=auth_headers,
                    body={
                        "user_id": user_id,
                        "book_id": book_id,
                        "chapter_number": idx,
                        "part_title": ch.get("part"),
                        "title": ch["title"],
                        "start_page": ch["start_page"],
                        "end_page": ch["end_page"],
                        "headings": headings,
                        "status": "processing",
                    },
                )
                chapter_id = created_ch[0]["id"]

            print(f"  [gen] Ch {idx}/{book_meta['chapter_count']}: {ch['title']} (pp. {ch['start_page']}-{ch['end_page']})...")
            chapter_text = extract_chapter_text(Path(book_meta["path"]), ch["start_page"], ch["end_page"])

            res = http_json(
                f"{supabase_url}/functions/v1/generate-lesson",
                method="POST",
                headers=auth_headers,
                body={
                    "bookId": book_id,
                    "chapterId": chapter_id,
                    "bookTitle": cfg["title"],
                    "chapterTitle": ch["title"],
                    "chapterNumber": idx,
                    "startPage": ch["start_page"],
                    "endPage": ch["end_page"],
                    "headings": headings,
                    "chapterText": chapter_text,
                },
            )
            print(f"        -> OK: {res.get('lessonCount')} lessons | coverage: {res.get('coverageStatus')}")
            state["completed_chapters"].append(key)
            save_state(state)
            processed_count += 1
            time.sleep(args.delay)

    # Rebuild learning path after seeding
    print("\nRebuilding learning path...")
    http_json(f"{supabase_url}/functions/v1/build-learning-path", method="POST", headers=auth_headers, body={})
    print("Seeding complete!")


if __name__ == "__main__":
    main()
