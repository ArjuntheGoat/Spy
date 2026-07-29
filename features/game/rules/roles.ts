import type { Player, RoleAssignment } from "../types";
import { shuffle } from "@/lib/utils/random";

export function assignRoles(players: Player[], spiesCount: number, previousSpyIds: string[] = []): RoleAssignment[] {
  const activePlayers = players.filter((player) => player.active);

  if (activePlayers.length < 3) {
    throw new Error("At least three active players are required.");
  }

  if (spiesCount < 1 || spiesCount >= activePlayers.length) {
    throw new Error("Invalid spy count.");
  }

  const orderedCandidates = [...activePlayers].sort((first, second) => {
    if (first.timesSpy !== second.timesSpy) {
      return first.timesSpy - second.timesSpy;
    }

    const firstWasSpy = previousSpyIds.includes(first.id) ? 1 : 0;
    const secondWasSpy = previousSpyIds.includes(second.id) ? 1 : 0;

    if (firstWasSpy !== secondWasSpy) {
      return firstWasSpy - secondWasSpy;
    }

    return Math.random() - 0.5;
  });

  const spyIds = new Set(orderedCandidates.slice(0, spiesCount).map((player) => player.id));

  return activePlayers.map((player) => ({
    playerId: player.id,
    role: spyIds.has(player.id) ? "spy" : "regular",
  }));
}

export function getSpyPlayerIds(roles: RoleAssignment[]): string[] {
  return roles.filter((role) => role.role === "spy").map((role) => role.playerId);
}

export function createPlayerOrder(players: Player[], randomize: boolean): string[] {
  const activePlayerIds = players
    .filter((player) => player.active)
    .sort((first, second) => first.order - second.order)
    .map((player) => player.id);

  return randomize ? shuffle(activePlayerIds) : activePlayerIds;
}
