import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "@/features/game/state-machine";

describe("state machine", () => {
  it("allows the private reveal flow without handoff screens", () => {
    expect(canTransition("prepare_roles", "role_reveal")).toBe(true);
    expect(canTransition("role_reveal", "role_reveal")).toBe(true);
    expect(canTransition("role_reveal", "discussion")).toBe(true);
  });

  it("prevents jumping from discussion into role reveal", () => {
    expect(() => assertTransition("discussion", "role_reveal")).toThrow("Invalid game transition");
  });

  it("allows tied votes to return to private voting for revotes", () => {
    expect(canTransition("vote_result", "voting")).toBe(true);
  });

  it("allows the timer to end the round during discussion or voting", () => {
    expect(canTransition("discussion", "round_result")).toBe(true);
    expect(canTransition("voting", "round_result")).toBe(true);
  });
});
