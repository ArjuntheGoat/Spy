import type { GamePhase } from "./types";

const allowedTransitions: Record<GamePhase, GamePhase[]> = {
  home: ["setup_players"],
  setup_players: ["setup_settings"],
  setup_settings: ["setup_players", "prepare_roles"],
  prepare_roles: ["role_handoff"],
  role_handoff: ["role_reveal", "discussion_ready"],
  role_reveal: ["role_handoff", "discussion_ready"],
  discussion_ready: ["discussion"],
  discussion: ["vote_handoff"],
  vote_handoff: ["voting", "vote_result"],
  voting: ["vote_handoff", "vote_result"],
  vote_result: ["vote_handoff", "spy_guess", "round_result"],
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
