import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { writeCompanionMessage } from "./companion.server";

const stats = z.object({ INT: z.number(), VIT: z.number(), WIS: z.number(), NRG: z.number() });
const block = z.object({ title: z.string(), path: z.string().optional(), time: z.string(), durationMin: z.number(), day: z.string().optional() });

export const getHubMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ stats, quests: z.array(block).max(20), events: z.array(block).max(30) }).parse(d))
  .handler(async ({ data }) => ({
    message: await writeCompanionMessage(
      "Greet the player for today. Point out a gap or highlight in today's quests and calendar events, and cheer on their lowest stat.",
      data,
    ),
  }));

export const getPlanMessage = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ stats, lowestStat: z.string(), addedQuests: z.array(block).max(20), events: z.array(block).max(30) }).parse(d),
  )
  .handler(async ({ data }) => ({
    message: await writeCompanionMessage(
      "You just planned the player's week by adding the quests in addedQuests into free calendar slots. Explain why in 1-2 sentences, starting from the lowest stat and how many of those quests target it (e.g. 'Your WIS is lowest, so I added 3 mindfulness sessions').",
      data,
    ),
  }));
