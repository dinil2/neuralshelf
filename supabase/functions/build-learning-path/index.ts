import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TRACK_WEIGHT: Record<string, number> = {
  foundations: 1,
  systems: 2,
  core_ml: 3,
  deep_learning: 4,
  ai_engineering: 5,
};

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

    // Fetch all books and lessons for this user
    const { data: books, error: bErr } = await supabase
      .from("books")
      .select("id, title, track, difficulty, reading_order, is_optional_side_track")
      .eq("user_id", userId);

    if (bErr) throw bErr;

    const sortedBooks = [...(books ?? [])].sort((a, b) => {
      const tw = (TRACK_WEIGHT[a.track] ?? 9) - (TRACK_WEIGHT[b.track] ?? 9);
      if (tw !== 0) return tw;
      if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
      return a.reading_order - b.reading_order;
    });

    // Update book reading_order
    for (let i = 0; i < sortedBooks.length; i++) {
      await supabase
        .from("books")
        .update({ reading_order: i + 1 })
        .eq("id", sortedBooks[i].id);
    }

    // Rebuild reading_path entries across all lessons
    const { data: chapters } = await supabase
      .from("chapters")
      .select("id, book_id, chapter_number")
      .eq("user_id", userId)
      .order("chapter_number", { ascending: true });

    const { data: lessons } = await supabase
      .from("lessons")
      .select("id, book_id, chapter_id, lesson_order, title")
      .eq("user_id", userId)
      .order("lesson_order", { ascending: true });

    const chapterMap = new Map((chapters ?? []).map((c) => [c.id, c.chapter_number]));

    await supabase.from("reading_path").delete().eq("user_id", userId);

    const pathRows: Array<Record<string, unknown>> = [];
    let pos = 1;
    for (const book of sortedBooks) {
      const bookLessons = (lessons ?? [])
        .filter((l) => l.book_id === book.id)
        .sort((a, b) => {
          const ca = chapterMap.get(a.chapter_id) ?? 0;
          const cb = chapterMap.get(b.chapter_id) ?? 0;
          if (ca !== cb) return ca - cb;
          return a.lesson_order - b.lesson_order;
        });

      for (const lesson of bookLessons) {
        pathRows.push({
          user_id: userId,
          book_id: book.id,
          lesson_id: lesson.id,
          stage: book.track,
          position: pos++,
          reason: `Part of ${book.title} (${book.track.replace("_", " ")})`,
          is_merged_duplicate: false,
        });
      }
    }

    if (pathRows.length > 0) {
      await supabase.from("reading_path").insert(pathRows);
    }

    return new Response(
      JSON.stringify({ ok: true, booksRanked: sortedBooks.length, pathSteps: pathRows.length }),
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
