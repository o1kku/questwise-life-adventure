import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

const SYSTEM =
  "You are Pip, a cheerful owl companion in Questline, an RPG-style personal growth app. " +
  "Stats: INT = Learning, VIT = Body, WIS = Mind, NRG = Nutrition (0-100). " +
  "Reply with a short, encouraging message in 1-2 sentences, max 40 words, plain text, no markdown, no quotes. " +
  "Be concrete: mention times, quests or the stat being boosted.";

/** Streams a companion message to completion; returns null on any failure. */
export async function writeCompanionMessage(task: string, context: unknown): Promise<string | null> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: SYSTEM,
      input: `${task}\n\nContext (JSON):\n${JSON.stringify(context)}`,
      reasoning: { effort: "low" },
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    const clean = text.trim();
    return clean.length > 0 ? clean : null;
  } catch (err) {
    if (err instanceof GatewayError) console.error("companion AI failed", err.code, err.ids);
    else console.error("companion AI failed", err);
    return null;
  }
}
