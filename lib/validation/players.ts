import { z } from "zod";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;

export const playerNamesSchema = z
  .array(z.string().trim().min(1, "Player names cannot be empty.").max(24, "Use shorter names."))
  .min(MIN_PLAYERS, `Add at least ${MIN_PLAYERS} players.`)
  .max(MAX_PLAYERS, `Use ${MAX_PLAYERS} players or fewer.`)
  .superRefine((names, context) => {
    const seen = new Set<string>();

    names.forEach((name, index) => {
      const key = name.trim().toLocaleLowerCase();

      if (seen.has(key)) {
        context.addIssue({
          code: "custom",
          message: "Player names must be unique.",
          path: [index],
        });
      }

      seen.add(key);
    });
  });

export function normalizeNames(names: string[]): string[] {
  return names.map((name) => name.trim()).filter(Boolean);
}
