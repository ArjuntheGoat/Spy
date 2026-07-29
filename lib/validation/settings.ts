import { z } from "zod";

export const MIN_CUSTOM_SECRETS = 6;

export const gameSettingsSchema = z
  .object({
    secretType: z.enum(["locations", "words"]),
    categoryId: z.string().min(1),
    customSecrets: z.array(z.string()).default([]),
    discussionSeconds: z.number().int().min(60).max(1800),
    spyMayGuess: z.boolean(),
    anonymousVoting: z.boolean(),
    roundsTotal: z.number().int().min(1).max(12),
    randomizePlayerOrderEachRound: z.boolean(),
    allowSelfVote: z.boolean(),
    tieRule: z.enum(["spy_wins", "revote"]),
    spiesCount: z.number().int().min(1).max(1),
  })
  .superRefine((settings, context) => {
    if (settings.categoryId !== "custom") {
      return;
    }

    const uniqueSecrets = new Set(
      settings.customSecrets
        .map((secret) => secret.trim().toLocaleLowerCase())
        .filter((secret) => secret.length > 0),
    );

    if (uniqueSecrets.size < MIN_CUSTOM_SECRETS) {
      context.addIssue({
        code: "custom",
        message: `Add at least ${MIN_CUSTOM_SECRETS} unique custom secrets.`,
        path: ["customSecrets"],
      });
    }
  });

export function parseCustomSecrets(value: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  value
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const key = entry.toLocaleLowerCase();

      if (!seen.has(key)) {
        seen.add(key);
        result.push(entry);
      }
    });

  return result;
}
