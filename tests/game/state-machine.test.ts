import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "@/features/game/state-machine";

describe("state machine", () => {
  it("allows the normal private reveal flow", () => {
    expect(canTransition("role_handoff", "role_reveal")).toBe(true);
    expect(canTransition("role_reveal", "role_handoff")).toBe(true);
    expect(canTransition("role_reveal", "discussion_ready")).toBe(true);
  });

  it("prevents jumping from discussion into role reveal", () => {
    expect(() => assertTransition("discussion", "role_reveal")).toThrow("Invalid game transition");
  });

  it("allows tied votes to return to private voting for revotes", () => {
    expect(canTransition("vote_result", "vote_handoff")).toBe(true);
  });
});
