import { describe, expect, it } from "vitest";
import { resolveVotes } from "@/features/game/rules/voting";
import type { RoleAssignment, Vote } from "@/features/game/types";

const roles: RoleAssignment[] = [
  { playerId: "a", role: "regular" },
  { playerId: "b", role: "spy" },
  { playerId: "c", role: "regular" },
];

describe("resolveVotes", () => {
  it("identifies the spy when the spy receives the most votes", () => {
    const votes: Vote[] = [
      { voterId: "a", targetId: "b" },
      { voterId: "b", targetId: "a" },
      { voterId: "c", targetId: "b" },
    ];

    expect(resolveVotes(votes, roles, "spy_wins")).toMatchObject({
      accusedPlayerId: "b",
      tied: false,
      groupIdentifiedSpy: true,
    });
  });

  it("does not identify the spy when an innocent player receives the most votes", () => {
    const votes: Vote[] = [
      { voterId: "a", targetId: "c" },
      { voterId: "b", targetId: "c" },
      { voterId: "c", targetId: "b" },
    ];

    expect(resolveVotes(votes, roles, "spy_wins")).toMatchObject({
      accusedPlayerId: "c",
      tied: false,
      groupIdentifiedSpy: false,
    });
  });

  it("marks tied votes without exposing a single accused player", () => {
    const votes: Vote[] = [
      { voterId: "a", targetId: "b" },
      { voterId: "b", targetId: "a" },
    ];

    expect(resolveVotes(votes, roles, "spy_wins")).toMatchObject({
      accusedPlayerId: null,
      tied: true,
      groupIdentifiedSpy: false,
    });
  });
});
