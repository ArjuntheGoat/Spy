import { describe, expect, it } from "vitest";
import { assignRoles, getSpyPlayerIds } from "@/features/game/rules/roles";
import type { Player } from "@/features/game/types";

const players: Player[] = [
  { id: "a", name: "Ari", order: 0, active: true, timesSpy: 2, score: 0 },
  { id: "b", name: "Bea", order: 1, active: true, timesSpy: 0, score: 0 },
  { id: "c", name: "Cal", order: 2, active: true, timesSpy: 1, score: 0 },
  { id: "d", name: "Dev", order: 3, active: true, timesSpy: 1, score: 0 },
];

describe("assignRoles", () => {
  it("assigns exactly the requested number of spies", () => {
    const roles = assignRoles(players, 1);

    expect(getSpyPlayerIds(roles)).toHaveLength(1);
    expect(roles).toHaveLength(players.length);
  });

  it("prefers players who have been spy fewer times", () => {
    const roles = assignRoles(players, 1);

    expect(getSpyPlayerIds(roles)).toEqual(["b"]);
  });

  it("rejects invalid spy counts", () => {
    expect(() => assignRoles(players, players.length)).toThrow("Invalid spy count.");
  });
});
