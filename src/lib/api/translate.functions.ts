import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Translate a short label (e.g. a category name) into Arabic and Sorani
 * Kurdish using the Lovable AI gateway. Returns `{ ar, ckb }` strings.
 */
export const translateCategoryName = createServerFn({ method: "POST" })
  .inputValidator(z.object({ text: z.string().min(1).max(200) }))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content:
              "You translate short product/category labels. Respond ONLY with strict JSON of the form {\"ar\":\"...\",\"ckb\":\"...\"} — Arabic (ar) and Sorani Kurdish (ckb). Keep it short, natural, no quotes inside values, no extra commentary.",
          },
          { role: "user", content: data.text },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("Rate limit reached. Please retry shortly.");
      if (res.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
      throw new Error(`AI translate failed (${res.status}): ${body.slice(0, 200)}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content ?? "";
    let parsed: { ar?: string; ckb?: string };
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    }
    return {
      ar: typeof parsed.ar === "string" ? parsed.ar.trim() : "",
      ckb: typeof parsed.ckb === "string" ? parsed.ckb.trim() : "",
    };
  });
