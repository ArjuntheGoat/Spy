import { describe, expect, it } from "vitest";
import { createInitialGameState, defaultSettings } from "@/features/game/defaults";
import { gameReducer } from "@/features/game/reducer";
import type { GameState } from "@/features/game/types";

function startTimedDiscussion(): GameState {
  let state = createInitialGameState();
  state = gameReducer(state, { type: "START_NEW_GAME" });
  state = gameReducer(state, { type: "SET_PLAYERS", names: ["Ari", "Bea", "Cal"] });
  state = gameReducer(state, {
    type: "SET_SETTINGS",
    settings: { ...defaultSettings, discussionSeconds: 60, spyMayGuess: false },
  });
  state = gameReducer(state, { type: "PREPARE_ROUND" });

  const round = state.currentRound;
  if (!round) {
    throw new Error("Expected an active round.");
  }

  for (let index = 0; index < round.revealOrder.length; index += 1) {
    state = gameReducer(state, { type: "HIDE_ROLE" });
  }

  return state;
}

describe("round timer timeout", () => {
  it("starts the timer as soon as roles are finished", () => {
    const state = startTimedDiscussion();

    expect(state.phase).toBe("discussion");
    expect(state.currentRound?.timer.running).toBe(true);
  });

  it("awards the spy the round when time runs out before the spy is voted out", () => {
    let state = startTimedDiscussion();

    expect(state.phase).toBe("discussion");
    expect(state.currentRound?.timer.running).toBe(true);

    state = gameReducer(state, { type: "TICK_TIMER", seconds: 60 });

    expect(state.phase).toBe("round_result");
    expect(state.rounds.at(-1)?.winner).toBe("spies");
    expect(state.rounds.at(-1)?.endedByTimeout).toBe(true);
    expect(state.scores.spyWins).toBe(1);
  });

  it("keeps the timer running after discussion ends so voting still races the clock", () => {
    let state = startTimedDiscussion();
    state = gameReducer(state, { type: "END_DISCUSSION" });

    expect(state.phase).toBe("voting");
    expect(state.currentRound?.timer.running).toBe(true);

    state = gameReducer(state, { type: "TICK_TIMER", seconds: 60 });

    expect(state.phase).toBe("round_result");
    expect(state.rounds.at(-1)?.endedByTimeout).toBe(true);
  });
});
