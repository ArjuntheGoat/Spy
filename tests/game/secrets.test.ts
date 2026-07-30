import { describe, expect, it } from "vitest";
import { defaultSettings } from "@/features/game/defaults";
import { selectSecret } from "@/features/game/rules/secrets";
import { getAllEntries } from "@/lib/content/secrets";

describe("selectSecret", () => {
  it("picks from every location when category is all", () => {
    const pool = new Set(getAllEntries("locations"));
    expect(pool.size).toBeGreaterThan(20);

    for (let index = 0; index < 40; index += 1) {
      const secret = selectSecret({ ...defaultSettings, secretType: "locations", categoryId: "all" });
      expect(secret.categoryId).toBe("all");
      expect(pool.has(secret.value)).toBe(true);
    }
  });

  it("picks from every word when category is all", () => {
    const pool = new Set(getAllEntries("words"));
    expect(pool.size).toBeGreaterThan(10);

    for (let index = 0; index < 40; index += 1) {
      const secret = selectSecret({ ...defaultSettings, secretType: "words", categoryId: "all" });
      expect(secret.categoryId).toBe("all");
      expect(pool.has(secret.value)).toBe(true);
    }
  });
});
