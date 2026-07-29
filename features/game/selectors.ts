import type { GameState, Player, RoleAssignment } from "./types";

export function getPlayerById(state: GameState, playerId: string): Player {
  const player = state.players.find((item) => item.id === playerId);

  if (!player) {
    throw new Error("Player not found.");
  }

  return player;
}

export function getRoleForPlayer(roles: RoleAssignment[], playerId: string): RoleAssignment {
  const role = roles.find((item) => item.playerId === playerId);

  if (!role) {
    throw new Error("Role not found.");
  }

  return role;
}

export function getCurrentRevealPlayer(state: GameState): Player | null {
  const round = state.currentRound;
  const playerId = round?.revealOrder[round.revealIndex];
  return playerId ? getPlayerById(state, playerId) : null;
}

export function getCurrentVotingPlayer(state: GameState): Player | null {
  const round = state.currentRound;
  const playerId = round?.voteOrder[round.voteIndex];
  return playerId ? getPlayerById(state, playerId) : null;
}
