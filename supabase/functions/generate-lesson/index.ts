import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { GeneratedChapterOutputSchema } from "../_shared/blocks.ts";
import { CONTENT_SPEC_SYSTEM_PROMPT } from "../_shared/contentSpec.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GenerateRequest {
  bookId: string;
  chapterId: string;
  jobId?: string;
  bookTitle: string;
  chapterTitle: string;
  chapterNumber: number;
  startPage: number;
  endPage: number;
  headings: string[];
  chapterText: string;
}

async function callGemini(prompt: string, systemPrompt: string): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  const model = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
  if (!apiKey) throw new Error("GEMINI_API_KEY secret is not configured in Supabase Edge Function Secrets.");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 400)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned an empty response.");
  return text;
}

function flattenPlainText(blocks: unknown[]): string {
  return JSON.stringify(blocks)
    .replace(/[{}\[\]"]+/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 12000);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;
    const payload = (await req.json()) as GenerateRequest;

    if (payload.jobId) {
      await supabase
        .from("processing_jobs")
        .update({
          status: "processing",
          progress_pct: 20,
          message: `Generating micro-lessons for ${payload.chapterTitle}...`,
          started_at: new Date().toISOString(),
        })
        .eq("id", payload.jobId);
    }

    const truncatedText = payload.chapterText.slice(0, 48000);
    const basePrompt = `
Book: ${payload.bookTitle}
Chapter ${payload.chapterNumber}: ${payload.chapterTitle}
Pages: ${payload.startPage}–${payload.endPage}
Headings to cover (100% required): ${JSON.stringify(payload.headings)}

SOURCE CHAPTER TEXT:
"""
${truncatedText}
"""

Return ONLY valid JSON with shape:
{
  "lessons": [
    {
      "slug": "kebab-case-slug",
      "title": "Lesson Title",
      "tldr": "2-3 sentence summary",
      "why_it_matters": "1 sentence on real-world engineering impact",
      "estimated_minutes": 5,
      "start_page": ${payload.startPage},
      "end_page": ${payload.endPage},
      "covered_headings": ["heading 1"],
      "blocks": [ ...valid LessonBlock objects following the exact pedagogical order... ],
      "quiz": [ { "question": "...", "options": ["A","B","C","D"], "correct_index": 0, "explanation": "...", "difficulty": 2 } ],
      "flashcards": [ { "front": "...", "back": "...", "hint": "...", "tags": ["tag"] } ],
      "concepts": [ { "name": "...", "slug": "...", "short_definition": "...", "detailed_explanation": "...", "category": "ml", "difficulty": 2 } ]
    }
  ],
  "coverage_report": {
    "items": [ { "heading": "...", "status": "covered", "lessonSlug": "..." } ],
    "coverage_pct": 100
  }
}`;

    let rawJson = "";
    let parsedOutput = null;
    let lastError = "";

    for (let attempt = 1; attempt <= 3; attempt++) {
      const prompt =
        attempt === 1
          ? basePrompt
          : `The previous JSON output failed strict Zod validation with error:\n${lastError}\n\nRepair and return ONLY valid JSON matching the exact schema. Previous output:\n${rawJson.slice(0, 12000)}`;

      rawJson = await callGemini(prompt, CONTENT_SPEC_SYSTEM_PROMPT);
      try {
        const obj = JSON.parse(rawJson);
        const validated = GeneratedChapterOutputSchema.safeParse(obj);
        if (validated.success) {
          parsedOutput = validated.data;
          break;
        }
        lastError = JSON.stringify(validated.error.issues.slice(0, 8));
      } catch (e) {
        lastError = e instanceof Error ? e.message : String(e);
      }
    }

    if (!parsedOutput) {
      throw new Error(`Failed Zod validation after 3 attempts: ${lastError}`);
    }

    // Save lessons, quizzes, flashcards, and concepts
    for (let i = 0; i < parsedOutput.lessons.length; i++) {
      const lesson = parsedOutput.lessons[i];
      const { data: savedLesson, error: lessonErr } = await supabase
        .from("lessons")
        .upsert(
          {
            user_id: userId,
            book_id: payload.bookId,
            chapter_id: payload.chapterId,
            lesson_order: i + 1,
            slug: lesson.slug,
            title: lesson.title,
            tldr: lesson.tldr,
            why_it_matters: lesson.why_it_matters,
            estimated_minutes: lesson.estimated_minutes,
            start_page: lesson.start_page,
            end_page: lesson.end_page,
            blocks: lesson.blocks,
            covered_headings: lesson.covered_headings,
            plain_text_index: flattenPlainText(lesson.blocks),
          },
          { onConflict: "chapter_id,lesson_order" }
        )
        .select("id")
        .single();

      if (lessonErr || !savedLesson) throw lessonErr ?? new Error("Failed to save lesson");

      if (lesson.quiz.length > 0) {
        await supabase.from("quiz_questions").delete().eq("lesson_id", savedLesson.id);
        await supabase.from("quiz_questions").insert(
          lesson.quiz.map((q) => ({
            user_id: userId,
            book_id: payload.bookId,
            chapter_id: payload.chapterId,
            lesson_id: savedLesson.id,
            ...q,
          }))
        );
      }

      if (lesson.flashcards.length > 0) {
        await supabase.from("flashcards").delete().eq("lesson_id", savedLesson.id);
        await supabase.from("flashcards").insert(
          lesson.flashcards.map((fc) => ({
            user_id: userId,
            book_id: payload.bookId,
            chapter_id: payload.chapterId,
            lesson_id: savedLesson.id,
            ...fc,
          }))
        );
      }

      for (const concept of lesson.concepts) {
        await supabase.from("concepts").upsert(
          {
            user_id: userId,
            name: concept.name,
            slug: concept.slug,
            short_definition: concept.short_definition,
            detailed_explanation: concept.detailed_explanation,
            category: concept.category,
            difficulty: concept.difficulty,
            primary_book_id: payload.bookId,
            primary_lesson_id: savedLesson.id,
          },
          { onConflict: "user_id,slug" }
        );
      }
    }

    const covStatus = parsedOutput.coverage_report.coverage_pct >= 99 ? "clean" : "partial";
    await supabase
      .from("chapters")
      .update({
        coverage_report: parsedOutput.coverage_report,
        coverage_status: covStatus,
        status: "ready",
      })
      .eq("id", payload.chapterId);

    if (payload.jobId) {
      await supabase
        .from("processing_jobs")
        .update({
          status: "completed",
          progress_pct: 100,
          message: `Generated ${parsedOutput.lessons.length} micro-lessons`,
          completed_at: new Date().toISOString(),
        })
        .eq("id", payload.jobId);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        lessonCount: parsedOutput.lessons.length,
        coverageStatus: covStatus,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
