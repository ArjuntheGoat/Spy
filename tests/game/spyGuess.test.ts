import { describe, expect, it } from "vitest";
import { isSpyGuessCorrect, normalizeGuess } from "@/features/game/rules/spyGuess";

describe("spy guessing", () => {
  it("normalizes whitespace and casing", () => {
    expect(normalizeGuess("  Space   Station ")).toBe("space station");
  });

  it("matches the exact normalized secret", () => {
    expect(isSpyGuessCorrect("space station", "Space Station")).toBe(true);
    expect(isSpyGuessCorrect("station", "Space Station")).toBe(false);
  });
});
