import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TutorRequest {
  lessonId?: string;
  question: string;
  mode?: "chat" | "eli12";
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}

const MAX_REQUESTS_PER_WINDOW = 30;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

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

    // Basic per-user rate limiting
    const now = new Date();
    const { data: rl } = await supabase
      .from("tutor_rate_limits")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (rl) {
      const elapsed = now.getTime() - new Date(rl.window_start).getTime();
      if (elapsed < WINDOW_MS) {
        if (rl.request_count >= MAX_REQUESTS_PER_WINDOW) {
          return new Response(
            JSON.stringify({ error: "Rate limit reached. Take a quick breather and try again in a few minutes." }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        await supabase
          .from("tutor_rate_limits")
          .update({ request_count: rl.request_count + 1 })
          .eq("user_id", userId);
      } else {
        await supabase
          .from("tutor_rate_limits")
          .update({ window_start: now.toISOString(), request_count: 1 })
          .eq("user_id", userId);
      }
    } else {
      await supabase.from("tutor_rate_limits").insert({
        user_id: userId,
        window_start: now.toISOString(),
        request_count: 1,
      });
    }

    const body = (await req.json()) as TutorRequest;
    let lessonContext = "";

    if (body.lessonId) {
      const { data: lesson } = await supabase
        .from("lessons")
        .select("title, tldr, why_it_matters, blocks")
        .eq("id", body.lessonId)
        .maybeSingle();

      if (lesson) {
        lessonContext = `CURRENT LESSON: ${lesson.title}\nTL;DR: ${lesson.tldr}\nWHY IT MATTERS: ${lesson.why_it_matters}\nCONTENT:\n${JSON.stringify(lesson.blocks).slice(0, 14000)}`;
      }
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    const model = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
    if (!apiKey) throw new Error("GEMINI_API_KEY secret is not configured in Supabase Edge Function Secrets.");

    const systemPrompt =
      body.mode === "eli12"
        ? `You are a warm, ADHD-friendly tutor explaining a tricky concept to a 21-year-old software engineering student. Use the "Explain like I'm 12" style: start with ONE concrete everyday analogy, then 3 short bullet points, then 1 tiny code or real-world example. Keep it under 180 words. Base your answer on the lesson content first.`
        : `You are NeuralShelf's ADHD-friendly AI Tutor. Answer from the current lesson content first. Keep explanations concise, visual (short bullets, tiny code snippets), and encouraging. Never write walls of text. If adding info beyond the lesson, label it "(Extra context)".`;

    const contents = [
      ...(body.history ?? []).slice(-6).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      {
        role: "user",
        parts: [{ text: `${lessonContext ? lessonContext + "\n\n" : ""}STUDENT QUESTION:\n${body.question}` }],
      },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
        }),
      }
    );

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Gemini error (${res.status}): ${errTxt.slice(0, 300)}`);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "I couldn't generate an answer just now. Try rephrasing!";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
