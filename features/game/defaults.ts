import type { GameSettings, GameState } from "./types";
import { createId } from "@/lib/utils/ids";

export const defaultSettings: GameSettings = {
  secretType: "locations",
  categoryId: "everyday",
  customSecrets: [],
  discussionSeconds: 300,
  spyMayGuess: true,
  anonymousVoting: true,
  roundsTotal: 3,
  randomizePlayerOrderEachRound: true,
  allowSelfVote: false,
  tieRule: "spy_wins",
  spiesCount: 1,
};

export function createInitialGameState(): GameState {
  const now = new Date().toISOString();

  return {
    id: createId("game"),
    phase: "home",
    players: [],
    settings: defaultSettings,
    rounds: [],
    currentRound: null,
    scores: {
      regularWins: 0,
      spyWins: 0,
    },
    privacyCoverVisible: false,
    createdAt: now,
    updatedAt: now,
  };
}
