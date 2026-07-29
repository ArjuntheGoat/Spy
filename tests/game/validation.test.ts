import { describe, expect, it } from "vitest";
import { playerNamesSchema } from "@/lib/validation/players";
import { defaultSettings } from "@/features/game/defaults";
import { gameSettingsSchema, parseCustomSecrets } from "@/lib/validation/settings";

describe("setup validation", () => {
  it("rejects duplicate player names case-insensitively", () => {
    expect(playerNamesSchema.safeParse(["Ari", "bea", "ARI"]).success).toBe(false);
  });

  it("requires at least three players", () => {
    expect(playerNamesSchema.safeParse(["Ari", "Bea"]).success).toBe(false);
  });

  it("parses unique custom secrets", () => {
    expect(parseCustomSecrets("Airport, airport\nLibrary")).toEqual(["Airport", "Library"]);
  });

  it("rejects short custom secret lists", () => {
    expect(
      gameSettingsSchema.safeParse({
        ...defaultSettings,
        categoryId: "custom",
        customSecrets: ["one", "two"],
      }).success,
    ).toBe(false);
  });
});
