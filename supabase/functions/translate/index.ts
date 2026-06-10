import Anthropic from "https://esm.sh/@anthropic-ai/sdk@0.55.0";
import { corsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text } = await req.json() as { text: string };
    if (!text || typeof text !== "string") throw new Error("text is required");

    const client = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      system:
        'You translate short product/category labels. Respond ONLY with strict JSON of the form {"ar":"...","ckb":"..."} — Arabic (ar) and Sorani Kurdish (ckb). Keep it short, natural, no quotes inside values, no extra commentary.',
      messages: [{ role: "user", content: text }],
    });

    const content = response.content[0]?.type === "text" ? response.content[0].text : "";
    let parsed: { ar?: string; ckb?: string };
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    }

    return new Response(
      JSON.stringify({
        ar: typeof parsed.ar === "string" ? parsed.ar.trim() : "",
        ckb: typeof parsed.ckb === "string" ? parsed.ckb.trim() : "",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
