import type { GamePhase } from "./types";

const allowedTransitions: Record<GamePhase, GamePhase[]> = {
  home: ["setup_players"],
  setup_players: ["setup_settings"],
  setup_settings: ["setup_players", "prepare_roles"],
  prepare_roles: ["role_reveal"],
  role_reveal: ["role_reveal", "discussion"],
  discussion: ["voting", "round_result"],
  voting: ["voting", "vote_result", "round_result"],
  vote_result: ["voting", "spy_guess", "round_result"],
  spy_guess: ["round_result"],
  round_result: ["prepare_roles", "game_result"],
  game_result: ["home", "setup_players", "prepare_roles"],
};

export function canTransition(from: GamePhase, to: GamePhase): boolean {
  return allowedTransitions[from].includes(to);
}

export function assertTransition(from: GamePhase, to: GamePhase): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid game transition: ${from} -> ${to}`);
  }
}

export const TIMED_PHASES: GamePhase[] = ["discussion", "voting", "vote_result", "spy_guess"];

export const TIMER_TICK_PHASES: GamePhase[] = ["discussion", "voting"];
